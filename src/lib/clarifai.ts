const CLARIFAI_PAT = process.env.EXPO_PUBLIC_CLARIFAI_PAT || "";
const CLARIFAI_USER_ID = "clarifai";
const CLARIFAI_APP_ID = "main";
const CLARIFAI_MODEL_ID = "food-item-recognition";

export interface DetectedIngredient {
  name: string;
  confidence: number;
  weight?: number; // in grams, user will edit this
}

export async function detectIngredientsFromImage(
  imageBase64: string
): Promise<DetectedIngredient[]> {
  try {
    const response = await fetch(
      `https://api.clarifai.com/v2/users/${CLARIFAI_USER_ID}/apps/${CLARIFAI_APP_ID}/models/${CLARIFAI_MODEL_ID}/outputs`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Key ${CLARIFAI_PAT}`,
        },
        body: JSON.stringify({
          inputs: [
            {
              data: {
                image: {
                  base64: imageBase64,
                },
              },
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Clarifai API error: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.outputs || !data.outputs[0]?.data?.concepts) {
      return [];
    }

    const concepts = data.outputs[0].data.concepts;
    
    // Filter for high-confidence food items and convert to ingredients
    const ingredients: DetectedIngredient[] = concepts
      .filter((concept: any) => concept.value > 0.5) // Confidence threshold
      .slice(0, 10) // Limit to 10 ingredients
      .map((concept: any) => ({
        name: concept.name,
        confidence: concept.value,
        weight: 100, // Default 100g, user can edit
      }));

    return ingredients;
  } catch (error) {
    console.error("Clarifai detection error:", error);
    throw error;
  }
}
