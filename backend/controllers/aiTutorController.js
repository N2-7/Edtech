const Course = require('../models/Course');
const OpenAI = require('openai');

// POST /api/ai-tutor/courses/:courseId/lectures/:lectureId/ask
const askAITutor = async (req, res) => {
  try {
    const { courseId, lectureId } = req.params;
    const { question, timestamp } = req.body;

    if (!process.env.OPENROUTER_API_KEY || process.env.OPENROUTER_API_KEY === 'your_openrouter_api_key_here') {
      return res.status(500).json({ message: 'OpenRouter API key is missing or not configured properly.' });
    }

    // Initialize OpenRouter (uses OpenAI client with custom base URL)
    const openrouter = new OpenAI({
      apiKey: process.env.OPENROUTER_API_KEY,
      baseURL: "https://openrouter.ai/api/v1"
    });

    // Fetch Course and Lecture
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const lecture = course.lectures.id(lectureId);
    if (!lecture) {
      return res.status(404).json({ message: 'Lecture not found' });
    }

    // Format timestamp (e.g. 125.5 seconds to "2:05")
    const minutes = Math.floor(timestamp / 60);
    const seconds = Math.floor(timestamp % 60);
    const timeString = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

    // Construct Contextual Prompt
    const prompt = `
You are an expert, friendly AI Tutor embedded in an online educational platform.
The student is asking a question about the course: "${course.title}".
They are currently watching the lecture: "${lecture.title}".
The student is exactly at this timestamp: ${timeString} in the video.

Lecture Description/Context:
${lecture.description || 'No description provided.'}

${lecture.transcript ? `Lecture Transcript:\n${lecture.transcript}\n` : ''}
Student's Question: "${question}"

Please provide a precise, helpful, and contextual answer to the student's question. 
Keep it clear, educational, and relatively concise. If they ask about something at their current timestamp, try to explain it in the context of the lecture.
    `;

    // Generate Response using OpenRouter
    const response = await openrouter.chat.completions.create({
      model: "anthropic/claude-3-haiku", // Free model on OpenRouter
      messages: [
        {
          role: "system",
          content: "You are an expert AI tutor helping students understand course content."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    });

    const answer = response.choices[0].message.content;

    res.status(200).json({
      answer: answer
    });
  } catch (error) {
    console.error('AI Tutor error:', error);
    res.status(500).json({ message: 'Failed to get answer from AI Tutor' });
  }
};

module.exports = {
  askAITutor
};
