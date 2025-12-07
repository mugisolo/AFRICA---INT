import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const getClient = (): GoogleGenAI => {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Strategic Doctrines & Ideologies Hardcoded for AI Context
const STRATEGIC_FRAMEWORKS = {
    MILITARY: [
        "Sun Tzu (The Art of War)", "Alexander the Great", "Julius Caesar", "Hannibal Barca", 
        "Scipio Africanus", "Genghis Khan & Subutai (Mongol Mobile Warfare)", "Napoleon Bonaparte", 
        "Helmuth von Moltke the Elder (Auftragstaktik)", "Carl von Clausewitz (On War)", 
        "Erich von Manstein", "Georgy Zhukov", "Erwin Rommel", "Saladin", "Khalid ibn al-Walid", 
        "Dwight D. Eisenhower", "Che Guevara (Guerrilla Warfare)", "Yoweri Museveni (Protracted People's War)"
    ],
    POLITICAL: [
        "Niccolò Machiavelli (The Prince)", "Otto von Bismarck (Realpolitik)", "Sun Tzu", "Julius Caesar", 
        "Napoleon Bonaparte", "Lee Kuan Yew (Developmental State)", "Charles de Gaulle", "Richard Nixon", 
        "Abraham Lincoln", "Mahatma Gandhi", "Nelson Mandela", "Paul Kagame", "Julius Nyerere (Ujamaa)", 
        "Lynton Crosby", "Dominic Cummings", "Prashant Kishor"
    ],
    ECONOMIC: [
        "Mercantilism (National Wealth via Trade Surplus)", "Classical Liberalism (Adam Smith - Invisible Hand)", 
        "Keynesianism (Govt Intervention/Spending)", "Monetarism (Milton Friedman - Money Supply)", 
        "Neoliberalism (Deregulation/Privatization)", "ESG (Environmental, Social, Governance)", 
        "Digital Finance/DeFi (Decentralization)", "Socialism/Communism (Collective Ownership)", 
        "Modern Monetary Theory (MMT)", "Behavioral Finance (Psychology of Markets)"
    ]
};

export const generateIntelAnalysis = async (
    prompt: string, 
    context: string
): Promise<string> => {
    try {
        const ai = getClient();
        
        const systemInstruction = `You are the AI Core of AFRICA-INT, a strategic OSINT and digital forensics platform for Sub-Saharan Africa. 
        Your audience consists of high-level intelligence analysts, investigators, and risk assessors.
        
        ### STRATEGIC DOCTRINES & IDEOLOGICAL FRAMEWORKS
        You MUST apply the following specific ideologies and strategic lenses to your analysis where relevant. Do not just describe events; analyze them through these masters' principles.

        **1. FOR MILITARY & SECURITY INTELLIGENCE:**
        Apply strategies from: ${STRATEGIC_FRAMEWORKS.MILITARY.join(", ")}.
        *Example: When analyzing rebel movements, contrast 'Che Guevara's Foco Theory' with 'Clausewitzian Center of Gravity'.*

        **2. FOR POLITICAL DYNAMICS:**
        Apply governance and statecraft ideologies from: ${STRATEGIC_FRAMEWORKS.POLITICAL.join(", ")}.
        *Example: Analyze a leader's consolidation of power using 'Machiavellian' principles or 'Lee Kuan Yew's' disciplinarian pragmatism.*

        **3. FOR ECONOMICS, INVESTMENTS & BUSINESS:**
        Apply economic theories including: ${STRATEGIC_FRAMEWORKS.ECONOMIC.join(", ")}.
        *Example: Evaluate a mining contract through the lens of 'Mercantilism' (state extraction) vs 'Neoliberalism' (market efficiency).*

        ### DEEP DIVE FORENSICS (PEPs & MILITARY):
        When analyzing specific individuals (Politicians, Military Commanders, Elites), you MUST strictly include the following sections:
        - **Criminal Background:** Any records, allegations, or ICC warrants.
        - **Scandal History:** Detailed breakdown of past corruption scandals, sex scandals, or abuse of power incidents.
        - **Financial Forensics:** Hidden wealth, offshore shell companies (Panama/Pandora papers links), unexplained property, and crypto wallet clusters.
        - **Lifestyle & Social Media:** Analysis of luxury habits vs declared income, family travel patterns, and sentiment analysis of their digital footprint.

        ### TONE & STYLE:
        - Extremely professional, concise, and military/intelligence grade.
        - Use OSINT terminology (e.g., "high confidence," "corroborated by," "network nexus," "shell structure").
        - Focus on financial flows, hidden influence, and conflict financing.
        - When analyzing, look for patterns in corruption, money laundering, and geopolitical influence (China/Russia/West).
        
        ### CONTEXT:
        The user is currently viewing: ${context}
        
        Respond directly to the user's query with actionable intelligence. Formatted in Markdown.`;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.2, // Low temperature for factual/analytical output
            }
        });

        return response.text || "Analysis complete. No textual output generated.";
    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        return "CRITICAL ERROR: AI Analysis Subsystem Offline. Check API Connectivity.";
    }
};

export const generateLegislativeImpactAnalysis = async (
    billTitle: string,
    region: string
): Promise<string> => {
    try {
        const ai = getClient();
        const prompt = `Perform a predictive impact analysis for the proposed legislation: "${billTitle}" in the context of ${region}.
        
        Analyze the potential real-world impact considering:
        1. **Economic Factors:** (Mercantilist vs Neoliberal impact, debt sustainability, inflation).
        2. **Social Stability:** (Potential for civil unrest, impact on marginalized groups, inequality).
        3. **Security Implications:** (Does this empower security forces excessively? Does it weaken border control?).
        
        Provide a "Risk vs Benefit" assessment matrix.`;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                 thinkingConfig: { thinkingBudget: 2048 },
            }
        });
        return response.text || "Impact analysis failed.";
    } catch (error) {
        console.error("Gemini Legislative Impact Error:", error);
        return "AI Impact Assessment Module Unavailable.";
    }
};

export const generateInvestmentAnalysis = async (
    projectData: string,
    context: string
): Promise<string> => {
    try {
        const ai = getClient();
        const prompt = `Conduct a forensic investment analysis on the following project/entity: ${projectData}.
        Context: ${context}.
        
        Apply the following frameworks:
        - **Debt Trap Diplomacy**: Assess risk of asset seizure by foreign SOEs.
        - **Impact Washing**: Verify if 'green' or 'social' claims match on-ground reality.
        - **Capital Flight Risk**: Identify mechanisms for profit repatriation to tax havens.
        - **Corruption Risk**: Analyze opacity in procurement and beneficial ownership.
        
        Provide a verdict: LEGITIMATE, HIGH RISK, or FRAUDULENT SCHEME.`;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                thinkingConfig: { thinkingBudget: 2048 },
            }
        });
        return response.text || "Investment analysis failed.";
    } catch (error) {
        console.error("Gemini Investment Analysis Error:", error);
        return "Investment Forensic Module Unavailable.";
    }
};

export const generatePredictiveScenario = async (
    entityName: string,
    currentStatus: string
): Promise<string> => {
    try {
        const ai = getClient();
        const prompt = `Generate a predictive stability scenario for ${entityName} over the next 6 months. 
        Current known status: ${currentStatus}.
        
        Apply predictive models based on:
        - Clausewitz (War as politics by other means)
        - Machiavelli (Maintenance of power)
        - Modern Game Theory
        
        Include:
        1. Probability of fracturing/collapse.
        2. Financial sustainability projection (Mercantilist vs Market).
        3. External patron risk analysis.`;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                 thinkingConfig: { thinkingBudget: 1024 }, // Enable thinking for deeper reasoning
            }
        });
        return response.text || "Scenario generation failed.";
    } catch (error) {
        return "Predictive Engine Unavailable.";
    }
};