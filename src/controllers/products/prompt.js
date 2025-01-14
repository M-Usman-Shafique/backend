import { checkAvailability, extractName } from "../../utils/prompt.js";

export const handlePrompt = async (req, res) => {
  const userPrompt = req.body.prompt;

  try {
    const productName = await extractName(userPrompt);
    if (!productName) {
      return res
        .status(400)
        .json({ message: "Sorry! Could not identify a product in the query." });
    }

    const responseMessage = await checkAvailability(productName);

    res.json({ message: responseMessage });
  } catch (error) {
    console.error("Error handling prompt:", error.message);
    res.status(500).json({ message: "Internal server error." });
  }
};
