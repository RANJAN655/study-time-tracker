export default async function handler(
  req,
  res
) {

  if (req.method !== "POST") {

    return res.status(405).json({
      reply: "Method not allowed",
    });
  }

  try {

    const { message } = req.body;

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",

        headers: {

          Authorization:
            `Bearer ${process.env.OPENROUTER_API_KEY}`,

          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({

          model:
            "openai/gpt-oss-20b:free",

          messages: [
            {
              role: "user",
              content: message,
            },
          ],
        }),
      }
    );

    const data =
      await response.json();

    const reply =
      data?.choices?.[0]?.message?.content
      || "No response";

    return res.status(200).json({
      reply,
    });

  } catch (err) {

    console.error(err);

    return res.status(500).json({
      reply: err.message,
    });
  }
}