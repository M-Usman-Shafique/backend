import { openai } from "../configs/openai.js";
import { Product } from "../models/Product.js";

export const extractName = async (prompt) => {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content:
            "You are an assistant that extracts product names from prompts.",
        },
        {
          role: "user",
          content: `Extract the product name from the following prompt: "${prompt}". Only return the product name.`,
        },
      ],
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error("Error extracting product name:", error.message);
    throw error;
  }
};

export const checkAvailability = async (productName) => {
  try {
    const product = await Product.findOne({
      name: new RegExp(productName, "i"),
    });
    if (product && product.stock > 0) {
      return `Yes, we have ${productName} in stock!`;
    } else if (product) {
      return `Sorry, ${productName} is currently out of stock.`;
    } else {
      return `We don't have ${productName} in our inventory.`;
    }
  } catch (error) {
    console.error("Error querying product availability:", error.message);
    return "There was an error checking product availability.";
  }
};
