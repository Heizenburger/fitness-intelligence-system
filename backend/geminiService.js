const { GoogleGenAI, Type } = require('@google/genai');

// Initialize the Google Gen AI client
// Note: We use process.env.GEMINI_API_KEY which needs to be present in .env
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || ''
});

// Primary high-effort reasoning models for protocol synthesis (Gemini 3.7 Flash as primary)
const PLAN_MODELS = [
  process.env.GEMINI_PLAN_MODEL,
  'gemini-3.7-flash',
  'gemini-3.5-flash',
  'gemini-2.5-pro',
  'gemini-2.5-flash',
  'gemini-2.0-flash'
].filter(Boolean);

// Fast responsive models for internal chatbot & live plan modifications (Gemini 3.5 Flash Lite as primary)
const CHAT_MODELS = [
  process.env.GEMINI_CHAT_MODEL,
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.0-flash'
].filter(Boolean);

/**
 * Generates a complete workout and diet routine using Google Gemini API
 * @param {Object} userData User profile and fitness objective parameters
 * @returns {Promise<Object>} Structured JSON containing training and diet protocol
 */
async function generateAdaptiveProtocol(userData) {
  const {
    name = "Aman Adil",
    gender = "Male",
    age = 21,
    weight = 75, // in kg
    height = 175, // in cm
    bodyFat = null, // percentage
    fitnessGoal = "muscle_gain", // muscle_gain, fat_loss, recomp, endurance
    experienceLevel = "intermediate", // beginner, intermediate, advanced
    workoutFrequency = 4, // days per week
    workoutPreference = "gym", // gym, home_bodyweight, hybrid
    dietPreference = "non_veg", // veg, non_veg, vegan, eggetarian
    allergies = "",
    budgetLimit = 350, // weekly or daily budget
    currency = "INR",
    budgetCycle = "daily" // daily, weekly
  } = userData;

  // Domain-specific prompt for fitness coaching and nutrition precision
  const prompt = `
    You are an Elite AI Virtual Coach and clinical sports nutritionist. Your task is to design a highly personalized, scientifically robust, macro-accurate, and budget-optimized Fitness and Nutrition Protocol.
    
    CRITICAL INPUT SPECIFICATIONS:
    - User Profile: ${gender}, ${age} years old, ${height}cm tall, weighing ${weight}kg. Body fat: ${bodyFat ? bodyFat + '%' : 'unspecified'}.
    - Experience Level: ${experienceLevel}.
    - Workout details: Goal is "${fitnessGoal}", targeting ${workoutFrequency} sessions/week, environment is "${workoutPreference}".
    - Nutrition context: Diet preference is "${dietPreference}", allergies/exclusions: "${allergies || 'none'}".
    - Budget optimization limit: ${budgetLimit} ${currency} per ${budgetCycle}. Your meal pricing must be highly realistic for this budget in the region of the currency (e.g. India for INR).
    
    SYSTEM CONSTRAINTS AND BEHAVIOR:
    1. PROGRESSIVE OVERLOAD ALGORITHM:
       - Every exercise must include custom Weight (or scale indicator), Reps, Sets, and Target RPE (Rate of Perceived Exertion, 1-10 scale).
       - Specify clear instructions for weekly progressive overload adaptation (e.g., how to add weight, reps, or manipulate rest times based on performance).
    2. MACRO-ACCURATE DIET PLAN:
       - Calculate exact Daily Target Macros (Protein, Carbs, Fats) and Total Calories based on the user's objective:
         - Muscle Gain: Hypertrophic caloric surplus (~+300 to 500 kcal over TDEE), high protein (1.8 - 2.2g/kg).
         - Fat Loss: Caloric deficit (~-400 to 600 kcal), high protein to spare lean mass (2.0 - 2.4g/kg).
         - Recomposition: Maintenance calories, high protein (2.2g/kg).
       - Provide a meal schedule (Breakfast, Lunch, Snacks, Dinner) with precise ingredient portions and calculated macros per meal.
    3. LOCALIZED BUDGET CONSTRAINT:
       - You must ESTIMATE realistic item costs in ${currency} based on the regional economy of that currency.
       - The cumulative cost of all meals must remain UNDER ${budgetLimit} ${currency} per ${budgetCycle}. Show cost breakdown!
    
    Respond STRICTLY in the specified structured JSON schema format.
  `;

  // Define structured JSON schema using the Google Gen AI SDK
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      userMetadata: {
        type: Type.OBJECT,
        properties: {
          tdee: { type: Type.INTEGER, description: "Calculated Total Daily Energy Expenditure in kcal" },
          targetCalories: { type: Type.INTEGER, description: "Target daily calorie intake in kcal" },
          targetProteinG: { type: Type.INTEGER, description: "Daily target protein in grams" },
          targetCarbsG: { type: Type.INTEGER, description: "Daily target carbohydrates in grams" },
          targetFatsG: { type: Type.INTEGER, description: "Daily target fats in grams" },
          surplusOrDeficitAmount: { type: Type.INTEGER, description: "Amount of calorie surplus or deficit" }
        },
        required: ["tdee", "targetCalories", "targetProteinG", "targetCarbsG", "targetFatsG"]
      },
      workoutProtocol: {
        type: Type.OBJECT,
        properties: {
          programName: { type: Type.STRING },
          weeklyFrequency: { type: Type.INTEGER },
          progressiveOverloadStrategy: { 
            type: Type.STRING, 
            description: "Detailed system instructions on how to dynamically progress weight/reps weekly." 
          },
          routineSplits: {
            type: Type.ARRAY,
            description: "List of training days/splits making up the user's frequency (e.g. Day 1: Upper, Day 2: Lower)",
            items: {
              type: Type.OBJECT,
              properties: {
                dayName: { type: Type.STRING, description: "e.g., Day 1: Upper Body" },
                focus: { type: Type.STRING },
                exercises: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      exerciseName: { type: Type.STRING },
                      sets: { type: Type.INTEGER },
                      repsRange: { type: Type.STRING, description: "e.g., 8-10 or 12-15" },
                      targetRpe: { type: Type.INTEGER, description: "Target RPE score (6-10)" },
                      restingIntervalSeconds: { type: Type.INTEGER },
                      coachingCue: { type: Type.STRING, description: "Technical execution tips" }
                    },
                    required: ["exerciseName", "sets", "repsRange", "targetRpe"]
                  }
                }
              },
              required: ["dayName", "focus", "exercises"]
            }
          }
        },
        required: ["programName", "weeklyFrequency", "progressiveOverloadStrategy", "routineSplits"]
      },
      nutritionProtocol: {
        type: Type.OBJECT,
        properties: {
          dailyBudgetLimit: { type: Type.INTEGER },
          estimatedDailyCost: { type: Type.INTEGER },
          currency: { type: Type.STRING },
          meals: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                mealName: { type: Type.STRING, description: "e.g., Breakfast, Post-Workout, Lunch" },
                timeWindow: { type: Type.STRING, description: "e.g., 08:00 AM" },
                ingredients: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      itemName: { type: Type.STRING, description: "e.g., Egg Whites or Whey Protein" },
                      portionSize: { type: Type.STRING, description: "e.g., 100g or 4 large" },
                      estimatedCost: { type: Type.NUMBER, description: "Localized cost of this ingredient portion" }
                    },
                    required: ["itemName", "portionSize", "estimatedCost"]
                  }
                },
                proteinG: { type: Type.INTEGER },
                carbsG: { type: Type.INTEGER },
                fatsG: { type: Type.INTEGER },
                caloriesKcal: { type: Type.INTEGER }
              },
              required: ["mealName", "ingredients", "proteinG", "carbsG", "fatsG", "caloriesKcal"]
            }
          },
          budgetShoppingTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Budget buying instructions to source protein and macros affordably in that currency location."
          },
          micronutrientGuide: {
            type: Type.OBJECT,
            properties: {
              hydrationGuide: { type: Type.STRING, description: "Daily water and electrolyte intake guidance" },
              dailyFiberG: { type: Type.INTEGER, description: "Target daily dietary fiber in grams" },
              essentialVitamins: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "e.g. Vitamin D3, Vitamin B12, Vitamin C" },
                    purpose: { type: Type.STRING, description: "e.g. Immunity, Testosterone support, Energy metabolism" },
                    foodSources: { type: Type.STRING, description: "e.g. Sunlight, Fortified milk, Citrus fruits" },
                    dailyDose: { type: Type.STRING, description: "e.g. 2000 IU, 2.4 mcg, 90 mg" }
                  },
                  required: ["name", "purpose", "foodSources"]
                }
              },
              essentialMinerals: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "e.g. Zinc, Magnesium, Iron, Calcium" },
                    purpose: { type: Type.STRING, description: "e.g. Muscle recovery, Sleep quality, Oxygen transport" },
                    foodSources: { type: Type.STRING, description: "e.g. Pumpkin seeds, Spinach, Lentils, Dairy" },
                    dailyDose: { type: Type.STRING, description: "e.g. 15 mg, 400 mg, 18 mg" }
                  },
                  required: ["name", "purpose", "foodSources"]
                }
              }
            }
          }
        },
        required: ["dailyBudgetLimit", "estimatedDailyCost", "currency", "meals"]
      }
    },
    required: ["userMetadata", "workoutProtocol", "nutritionProtocol"]
  };

  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '') {
    for (const modelName of PLAN_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: responseSchema,
            temperature: 0.2
          }
        });

        if (response && response.text) {
          const parsedData = JSON.parse(response.text);
          return parsedData;
        }
      } catch (err) {
        console.warn(`Gemini Plan model '${modelName}' attempt failed: ${err.message}. Trying next fallback...`);
      }
    }
  }

  console.warn("All Gemini Plan models exhausted or API key missing, generating deterministic adaptive protocol fallback.");
  return generateFallbackProtocol(userData);
}

/**
 * Deterministic fallback protocol generator if the API is offline or quota exceeded
 */
function generateFallbackProtocol(userData) {
  const {
    weight = 75,
    height = 175,
    age = 21,
    gender = 'Male',
    fitnessGoal = 'muscle_gain',
    workoutFrequency = 4,
    budgetLimit = 350,
    currency = 'INR'
  } = userData;

  // Harris-Benedict BMR calculation
  const bmr = gender === 'Female'
    ? 655 + (9.6 * weight) + (1.8 * height) - (4.7 * age)
    : 66 + (13.7 * weight) + (5 * height) - (6.8 * age);
  
  const activityMultiplier = 1.2 + (workoutFrequency * 0.08);
  const tdee = Math.round(bmr * activityMultiplier);

  let targetCalories = tdee;
  let surplusOrDeficit = 0;
  let proteinPerKg = 2.0;

  if (fitnessGoal === 'muscle_gain') {
    surplusOrDeficit = 350;
    targetCalories = tdee + surplusOrDeficit;
    proteinPerKg = 2.0;
  } else if (fitnessGoal === 'fat_loss') {
    surplusOrDeficit = -450;
    targetCalories = tdee + surplusOrDeficit;
    proteinPerKg = 2.2;
  } else {
    proteinPerKg = 2.0;
  }

  const targetProteinG = Math.round(weight * proteinPerKg);
  const targetFatsG = Math.round((targetCalories * 0.25) / 9);
  const remainingKcal = targetCalories - (targetProteinG * 4) - (targetFatsG * 9);
  const targetCarbsG = Math.max(50, Math.round(remainingKcal / 4));

  return {
    userMetadata: {
      tdee,
      targetCalories,
      targetProteinG,
      targetCarbsG,
      targetFatsG,
      surplusOrDeficitAmount: surplusOrDeficit
    },
    workoutProtocol: {
      programName: `Adaptive ${fitnessGoal.replace('_', ' ').toUpperCase()} Protocol (${workoutFrequency} Day Split)`,
      weeklyFrequency: workoutFrequency,
      progressiveOverloadStrategy: "Implement double progression. Hit the top end of the prescribed rep range for all sets before increasing load by 2.5kg. Keep 1-2 reps in reserve (RPE 8).",
      routineSplits: [
        {
          dayName: "Day 1: Upper Body Strength & Hypertrophy",
          focus: "Chest, Upper Back, Shoulders",
          exercises: [
            { exerciseName: "Barbell Bench Press", sets: 4, repsRange: "6-8", targetRpe: 8, restingIntervalSeconds: 120, coachingCue: "Retract scapulae, touch lower sternum with control." },
            { exerciseName: "Bent-Over Barbell Rows", sets: 4, repsRange: "8-10", targetRpe: 8, restingIntervalSeconds: 90, coachingCue: "Hinge at hips, pull elbows back toward hips." },
            { exerciseName: "Overhead Dumbbell Shoulder Press", sets: 3, repsRange: "8-12", targetRpe: 8, restingIntervalSeconds: 90, coachingCue: "Press vertically without hyperextending the lower back." },
            { exerciseName: "Incline Dumbbell Curl superset with Tricep Pushdown", sets: 3, repsRange: "10-12", targetRpe: 8, restingIntervalSeconds: 60, coachingCue: "Full elbow extension and peak biceps squeeze." }
          ]
        },
        {
          dayName: "Day 2: Lower Body Power & Posterior Chain",
          focus: "Quadriceps, Hamstrings, Core",
          exercises: [
            { exerciseName: "Barbell Back Squat", sets: 4, repsRange: "6-8", targetRpe: 8, restingIntervalSeconds: 120, coachingCue: "Brace core tight, descend to parallel with knees tracking toes." },
            { exerciseName: "Romanian Deadlift", sets: 3, repsRange: "8-10", targetRpe: 8, restingIntervalSeconds: 90, coachingCue: "Push hips back until deep hamstring stretch, keep spine neutral." },
            { exerciseName: "Walking Dumbbell Lunges", sets: 3, repsRange: "10-12 / leg", targetRpe: 7, restingIntervalSeconds: 75, coachingCue: "Maintain vertical torso and drive through front heel." },
            { exerciseName: "Standing Calf Raises", sets: 4, repsRange: "12-15", targetRpe: 9, restingIntervalSeconds: 45, coachingCue: "2-second pause at full stretch at the bottom." }
          ]
        }
      ]
    },
    nutritionProtocol: {
      dailyBudgetLimit: budgetLimit,
      estimatedDailyCost: Math.min(budgetLimit, Math.round(budgetLimit * 0.85)),
      currency: currency,
      meals: [
        {
          mealName: "High-Protein Energizing Breakfast",
          timeWindow: "08:00 AM",
          ingredients: [
            { itemName: "Eggs / Egg Whites", portionSize: "4 whole / 2 whites", estimatedCost: Math.round(budgetLimit * 0.25) },
            { itemName: "Rolled Oats & Banana", portionSize: "80g oats, 1 banana", estimatedCost: Math.round(budgetLimit * 0.15) }
          ],
          proteinG: Math.round(targetProteinG * 0.3),
          carbsG: Math.round(targetCarbsG * 0.35),
          fatsG: Math.round(targetFatsG * 0.3),
          caloriesKcal: Math.round(targetCalories * 0.32)
        },
        {
          mealName: "Recovery & Macro Lunch",
          timeWindow: "01:30 PM",
          ingredients: [
            { itemName: "Chicken Breast / Paneer / Tofu", portionSize: "180g", estimatedCost: Math.round(budgetLimit * 0.3) },
            { itemName: "Steamed Basmati Rice & Mixed Greens", portionSize: "150g cooked rice", estimatedCost: Math.round(budgetLimit * 0.15) }
          ],
          proteinG: Math.round(targetProteinG * 0.4),
          carbsG: Math.round(targetCarbsG * 0.4),
          fatsG: Math.round(targetFatsG * 0.4),
          caloriesKcal: Math.round(targetCalories * 0.42)
        }
      ],
      budgetShoppingTips: [
        "Buy whole eggs and oats in bulk to minimize per-gram protein expense.",
        "Utilize seasonal local market produce for micro-nutrients at fraction of supermarket pricing.",
        "Prep carb sources (rice, potatoes) in weekly batches to prevent impulse spending."
      ],
      micronutrientGuide: {
        hydrationGuide: "Aim for 3.5 to 4.0 Liters of water daily. Add a pinch of pink salt & lemon in morning water for electrolyte replenishment.",
        dailyFiberG: 32,
        essentialVitamins: [
          { name: "Vitamin D3", purpose: "Bone density, hormonal optimization & muscle recovery", foodSources: "Morning sunlight, fortified dairy/eggs (or 2000 IU supplement)", dailyDose: "2000 IU" },
          { name: "Vitamin B-Complex (B12/B6)", purpose: "Cellular energy production and amino acid breakdown", foodSources: "Eggs, dairy, leafy greens, nutritional yeast", dailyDose: "2.4 mcg (B12)" },
          { name: "Vitamin C", purpose: "Collagen synthesis, tendon health and immune defense", foodSources: "Amla (Indian gooseberry), lemon, bell peppers, oranges", dailyDose: "90 mg" }
        ],
        essentialMinerals: [
          { name: "Zinc", purpose: "Testosterone production, protein synthesis & tissue repair", foodSources: "Pumpkin seeds, chickpeas, lentils, whole eggs", dailyDose: "12-15 mg" },
          { name: "Magnesium", purpose: "Neuromuscular relaxation, cramping prevention & deep sleep", foodSources: "Spinach, almonds, dark chocolate (85%+), bananas", dailyDose: "400 mg" },
          { name: "Iron", purpose: "Hemoglobin oxygen delivery to working muscle fibers", foodSources: "Spinach, beetroot, lentils, jaggery (gud)", dailyDose: "18 mg" }
        ]
      }
    }
  };
}

/**
 * Handles interactive chatbot queries with domain guardrails and active plan modification.
 * @param {Object} options Options containing message, conversationHistory, currentProtocol, userProfile
 * @returns {Promise<Object>} Object with reply, isHealthOrFitnessQuery, planModified, updatedProtocol
 */
async function handleChatAssistant({ message, conversationHistory = [], currentProtocol = null, userProfile = null }) {
  const cleanMessage = (message || '').trim();

  // Try calling Gemini GenAI if API Key is available
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '') {
    try {
      const historyContext = conversationHistory.map(m => `${m.role === 'user' ? 'User' : 'FitForge AI'}: ${m.content}`).join('\n');
      
      const prompt = `
You are FitForge AI, an elite, certified Sports Nutritionist, Strength & Conditioning Specialist, and Biomechanics Coach.

STRICT DOMAIN GUARDRAIL INSTRUCTIONS:
1. You MUST ONLY answer questions directly related to health, fitness, workout routines, exercise technique, anatomy, macronutrients, micronutrients, diet plans, recipes, hydration, sports supplements, sleep, recovery, injury prevention, or modifying the user's FitForge plan.
2. If the user asks about ANYTHING ELSE (e.g. programming/coding, software, politics, movies, stocks/crypto, homework, history, pop culture, generic gossip), you MUST REFUSE POLITELY and remind them of your focus.
   Example refusal: "As your FitForge Coach, I specialize exclusively in fitness, training protocols, and nutrition. I can't assist with that topic, but feel free to ask me anything about your workout routines, meal plans, or health goals!"
   When refusing, set isHealthOrFitnessQuery = false and planModified = false.

PLAN MODIFICATION INSTRUCTIONS:
- The user may ask to change, swap, add, or customize specific parts of their current workout routine or meal schedule (e.g. "Swap Barbell Bench Press for Incline Dumbbell Press", "I don't eat oats, change my breakfast to egg bhurji and toast", "Increase my protein", "Add 10 min core work").
- Current User Profile: ${userProfile ? JSON.stringify(userProfile) : 'Standard profile'}
- Current Active Protocol JSON: ${currentProtocol ? JSON.stringify(currentProtocol) : 'None'}
- Conversation History:
${historyContext}
- User's Latest Request: "${cleanMessage}"

If the user wants a plan modification:
1. Set planModified = true and isHealthOrFitnessQuery = true.
2. Formulate a friendly, encouraging explanation in 'reply' summarizing what you changed and why.
3. In 'updatedProtocol', return the COMPLETE updated protocol matching the FitForge JSON schema with their requested changes applied. Keep all other unchanged exercises and meals intact.

If the user is asking a general health or fitness question:
1. Set planModified = false and isHealthOrFitnessQuery = true, updatedProtocol = null.
2. Provide a clear, supportive, scientifically sound answer in 'reply'.
`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          isHealthOrFitnessQuery: { type: Type.BOOLEAN },
          reply: { type: Type.STRING },
          planModified: { type: Type.BOOLEAN },
          updatedProtocol: {
            type: Type.OBJECT,
            properties: {
              userMetadata: {
                type: Type.OBJECT,
                properties: {
                  tdee: { type: Type.INTEGER },
                  targetCalories: { type: Type.INTEGER },
                  targetProteinG: { type: Type.INTEGER },
                  targetCarbsG: { type: Type.INTEGER },
                  targetFatsG: { type: Type.INTEGER },
                  surplusOrDeficitAmount: { type: Type.INTEGER }
                }
              },
              workoutProtocol: {
                type: Type.OBJECT,
                properties: {
                  programName: { type: Type.STRING },
                  weeklyFrequency: { type: Type.INTEGER },
                  progressiveOverloadStrategy: { type: Type.STRING },
                  routineSplits: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        dayName: { type: Type.STRING },
                        focus: { type: Type.STRING },
                        exercises: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              exerciseName: { type: Type.STRING },
                              sets: { type: Type.INTEGER },
                              reps: { type: Type.STRING },
                              targetRpe: { type: Type.INTEGER },
                              restIntervalSeconds: { type: Type.INTEGER },
                              coachingCue: { type: Type.STRING }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              },
              nutritionProtocol: {
                type: Type.OBJECT,
                properties: {
                  dietaryStrategy: { type: Type.STRING },
                  totalDailyCostINR: { type: Type.INTEGER },
                  dailyMeals: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        mealName: { type: Type.STRING },
                        timeWindow: { type: Type.STRING },
                        ingredients: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              itemName: { type: Type.STRING },
                              portionSize: { type: Type.STRING },
                              estimatedCost: { type: Type.INTEGER }
                            }
                          }
                        },
                        proteinG: { type: Type.INTEGER },
                        carbsG: { type: Type.INTEGER },
                        fatsG: { type: Type.INTEGER },
                        caloriesKcal: { type: Type.INTEGER }
                      }
                    }
                  },
                  budgetShoppingTips: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  micronutrientGuide: {
                    type: Type.OBJECT,
                    properties: {
                      hydrationGuide: { type: Type.STRING },
                      dailyFiberG: { type: Type.INTEGER },
                      essentialVitamins: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING },
                            purpose: { type: Type.STRING },
                            foodSources: { type: Type.STRING },
                            dailyDose: { type: Type.STRING }
                          }
                        }
                      },
                      essentialMinerals: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING },
                            purpose: { type: Type.STRING },
                            foodSources: { type: Type.STRING },
                            dailyDose: { type: Type.STRING }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        required: ["isHealthOrFitnessQuery", "reply", "planModified"]
      };

      for (const modelName of CHAT_MODELS) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: responseSchema,
              temperature: 0.2
            }
          });

          if (response && response.text) {
            const parsed = JSON.parse(response.text);
            return {
              isHealthOrFitnessQuery: parsed.isHealthOrFitnessQuery !== false,
              reply: parsed.reply,
              planModified: !!parsed.planModified,
              updatedProtocol: parsed.planModified ? parsed.updatedProtocol : null
            };
          }
        } catch (modelErr) {
          console.warn(`Gemini Chat model '${modelName}' failed: ${modelErr.message}. Trying next fallback model...`);
        }
      }
    } catch (err) {
      console.warn("Gemini chat invocation error, executing domain-guarded intelligent fallback:", err.message);
    }
  }

  // Fallback Engine with Guardrails and Plan Modification logic
  return executeDeterministicAssistantFallback({ message: cleanMessage, currentProtocol, userProfile });
}

/**
 * Deterministic fallback AI assistant with domain guardrail analysis and plan modifier.
 */
function executeDeterministicAssistantFallback({ message, currentProtocol, userProfile }) {
  const lower = message.toLowerCase();

  // 1. DOMAIN GUARDRAILS: Check for non-fitness queries
  const nonFitnessTriggers = [
    'code', 'python', 'javascript', 'html', 'css', 'react', 'java', 'c++', 'sql', 'bug', 'developer',
    'president', 'election', 'politics', 'government', 'war', 'news', 'prime minister',
    'stock', 'crypto', 'bitcoin', 'trading', 'investment', 'forex', 'finance market',
    'movie', 'actor', 'actress', 'song', 'music', 'celebrity', 'game', 'gaming', 'film',
    'math', 'homework', 'physics equation', 'essay', 'write a poem', 'joke'
  ];

  const fitnessKeywords = [
    'workout', 'exercise', 'diet', 'meal', 'food', 'protein', 'calories', 'macro', 'micro',
    'gym', 'weight', 'reps', 'sets', 'rpe', 'muscle', 'fat', 'cardio', 'supplement', 'creatine',
    'whey', 'sleep', 'recovery', 'hydration', 'water', 'split', 'bench', 'squat', 'deadlift',
    'chest', 'back', 'legs', 'shoulder', 'bicep', 'tricep', 'abs', 'paneer', 'chicken', 'egg', 'oats',
    'plan', 'routine', 'swap', 'change', 'replace', 'fitforge', 'health', 'fitness'
  ];

  const hasNonFitness = nonFitnessTriggers.some(t => new RegExp(`\\b${t}\\b`, 'i').test(lower));
  const hasFitness = fitnessKeywords.some(t => new RegExp(`\\b${t}\\b`, 'i').test(lower));

  // If clearly off-topic and lacks fitness context, politely refuse
  if (hasNonFitness && !hasFitness) {
    return {
      isHealthOrFitnessQuery: false,
      reply: "As your **FitForge AI Coach**, I specialize exclusively in fitness training, customized workout splits, nutrition planning, and athletic recovery. 🏋️‍♂️🥗\n\nI can't assist with general non-fitness topics, but please feel free to ask me to modify your workout routine, swap meals, or answer any health questions!",
      planModified: false,
      updatedProtocol: null
    };
  }

  // 2. PLAN MODIFICATIONS
  let updatedProtocol = currentProtocol ? JSON.parse(JSON.stringify(currentProtocol)) : null;
  let planModified = false;
  let reply = "";

  if (updatedProtocol) {
    // A) Swap Oats in breakfast
    if ((lower.includes('oats') || lower.includes('oatmeal')) && (lower.includes('change') || lower.includes('swap') || lower.includes('replace') || lower.includes('dont like') || lower.includes("don't like"))) {
      const breakfast = updatedProtocol.nutritionProtocol?.dailyMeals?.find(m => m.mealName.toLowerCase().includes('breakfast') || m.mealName.toLowerCase().includes('morning'));
      if (breakfast) {
        breakfast.ingredients = [
          { itemName: "Paneer / Besan Vegetable Chilla or Boiled Eggs", portionSize: "2 Chillas / 4 Boiled Eggs", estimatedCost: 45 },
          { itemName: "Whole Grain Toast with Peanut Butter & Banana", portionSize: "2 Slices + 1 tbsp PB", estimatedCost: 35 }
        ];
        breakfast.mealName = "High-Protein Energy Breakfast (Oat-Free)";
        planModified = true;
        reply = "✅ **Breakfast Updated!**\n\nI've replaced the rolled oats in your Breakfast with **Besan Vegetable Chilla / Boiled Eggs and Whole Grain Toast with Peanut Butter**. This maintains your high-protein target (~30g) and provides sustained complex carbohydrates without oats.\n\nYour updated schedule is now active on your dashboard!";
      }
    }
    // B) Swap Chicken for Veg/Paneer/Tofu/Soya
    else if (lower.includes('chicken') && (lower.includes('veg') || lower.includes('paneer') || lower.includes('tofu') || lower.includes('soya') || lower.includes('replace') || lower.includes('swap'))) {
      updatedProtocol.nutritionProtocol?.dailyMeals?.forEach(meal => {
        meal.ingredients = meal.ingredients.map(ing => {
          if (ing.itemName.toLowerCase().includes('chicken')) {
            return { itemName: "Low-Fat Paneer / Organic Tofu / Soya Chunks", portionSize: "180g (High Protein)", estimatedCost: ing.estimatedCost || 55 };
          }
          return ing;
        });
      });
      planModified = true;
      reply = "✅ **Meal Plan Updated to Vegetarian Protein!**\n\nI've swapped out all chicken servings in your meals with **Low-Fat Paneer, Tofu, and Soya Chunks (180g)**. This preserves your total daily protein target while ensuring your meals remain 100% aligned with your dietary preferences and budget constraints.";
    }
    // C) Swap Barbell Bench Press to Dumbbell Press
    else if ((lower.includes('bench press') || lower.includes('barbell bench')) && (lower.includes('dumbbell') || lower.includes('shoulder pain') || lower.includes('swap') || lower.includes('replace'))) {
      updatedProtocol.workoutProtocol?.routineSplits?.forEach(split => {
        split.exercises?.forEach(ex => {
          if (ex.exerciseName.toLowerCase().includes('bench press')) {
            ex.exerciseName = "Incline Dumbbell Press (Joint-Friendly)";
            ex.coachingCue = "Set bench at 30 degrees. Tuck elbows at 45 degrees to protect anterior shoulder capsule while maximizing sternal chest activation.";
          }
        });
      });
      planModified = true;
      reply = "✅ **Exercise Swapped!**\n\nI have replaced **Barbell Bench Press** with **Incline Dumbbell Press** in your workout split. Dumbbells offer greater freedom of motion, which is much friendlier on your shoulders and rotator cuffs while providing an excellent stretch for upper pectoral fibers.";
    }
    // D) Add Cardio / Core
    else if (lower.includes('cardio') || lower.includes('abs') || lower.includes('core')) {
      const firstSplit = updatedProtocol.workoutProtocol?.routineSplits?.[0];
      if (firstSplit && firstSplit.exercises) {
        firstSplit.exercises.push({
          exerciseName: "Hanging Leg Raises & Incline Treadmill Walk",
          sets: 3,
          reps: "15 reps / 12 min walk",
          targetRpe: 7,
          restIntervalSeconds: 60,
          coachingCue: "Focus on posterior pelvic tilt on leg raises. Maintain 12% incline at 4.5 km/h for cardiovascular conditioning."
        });
        planModified = true;
        reply = "✅ **Cardio & Core Protocol Added!**\n\nI've added **Hanging Leg Raises and 12-minute Incline Treadmill Walking** to your training routine. This bolsters your core stability and improves active cardiovascular recovery without impeding muscle hypertrophy.";
      }
    }
  }

  // 3. GENERAL HEALTH & FITNESS Q&A
  if (!planModified) {
    if (lower.includes('creatine')) {
      reply = "💧 **Creatine Monohydrate Guide**:\n\n- **Dosage**: Take 3–5g of pure Creatine Monohydrate daily, consistently at any time of day (post-workout with carbs is optimal).\n- **Hydration**: Drink an extra 500ml–1L of water daily, as creatine draws water intracellularly into muscle fibers.\n- **Benefits**: Increases ATP regeneration, allowing you to squeeze out 1–2 extra reps on heavy compound lifts and accelerating muscle volume growth.";
    } else if (lower.includes('progressive overload') || lower.includes('overload')) {
      reply = "📈 **Mastering Progressive Overload**:\n\nProgressive overload is the fundamental driver of muscle growth. Aim for the **Double Progression Method**:\n1. Keep weight constant until you can hit the top of your rep target with good form across all sets (e.g., 3 sets of 12 reps).\n2. Once achieved, increase the weight by **2.5% to 5%** (e.g., from 60kg to 62.5kg).\n3. Work your way back up in reps at the new weight!";
    } else if (lower.includes('rpe')) {
      reply = "🎯 **Understanding RPE (Rate of Perceived Exertion)**:\n\n- **RPE 10**: Maximum effort, 0 reps in reserve (could not do another rep).\n- **RPE 9**: 1 rep left in reserve.\n- **RPE 8**: 2 reps left in reserve (**Target for most hypertrophy sets**).\n- **RPE 7**: 3 reps left in reserve (ideal for warmups or high-volume accessories).\n\nTraining at RPE 8 allows maximum muscle stimulation with minimal central nervous system fatigue.";
    } else if (lower.includes('protein') || lower.includes('macro')) {
      reply = "🥩 **Optimizing Protein & Macronutrient Intake**:\n\n- **Daily Target**: Aim for **1.8g to 2.2g of protein per kg of body weight** for optimal muscle protein synthesis.\n- **Timing**: Distribute protein evenly across 3–4 meals (e.g., 30–45g per meal).\n- **Sources**: Eggs, chicken breast, paneer, tofu, Greek yogurt, lentils (dal/chana), and whey isolate are all top-tier options!";
    } else if (lower.includes('water') || lower.includes('hydration')) {
      reply = "🥤 **Daily Hydration Protocol**:\n\n- Aim for **3.5 to 4.0 Liters of water daily** for active athletes.\n- Add a pinch of pink salt and lemon juice to morning water for cellular electrolyte balance.\n- Even a 2% drop in hydration can reduce muscular strength and endurance by over 10%!";
    } else {
      reply = `👋 **FitForge AI Coach at your service!**\n\nI can help you with anything related to your fitness journey:\n- **Modify your current plan**: Say *"Swap oats for eggs in breakfast"* or *"Change Bench Press to Dumbbell Press"*.\n- **Ask health & fitness questions**: Inquire about supplements, protein timing, cardio, form cues, or recovery.\n\nWhat would you like to adjust or learn about today?`;
    }
  }

  return {
    isHealthOrFitnessQuery: true,
    reply: reply,
    planModified: planModified,
    updatedProtocol: planModified ? updatedProtocol : null
  };
}

module.exports = {
  generateAdaptiveProtocol,
  handleChatAssistant
};

