//  Отримуємо базові дані з Knowledge Graph
async function fetchKGData(name) {
    const url =
        "https://kgsearch.googleapis.com/v1/entities:search" +
        "?query=" + encodeURIComponent(name) +
        "&limit=1&indent=true&types=Person&types=SportsTeam&key=" + KG_API_KEY;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!data.itemListElement || data.itemListElement.length === 0) {
            return null;
        }
        return data.itemListElement[0].result;
    } catch (error) {
        console.error("Помилка KG API:", error);
        return null;
    }
}


//  Отримуємо статистику через Gemini API
async function fetchGeminiStats(playerName) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    const prompt = `
        Return a JSON object with statistics for football player: "${playerName}".
        
        Fields required:
        - current_club (string)
        - position (string)
        - country_name (string, Noun, e.g. "Argentina", not "Argentine") 
        - age (number)
        - preferred_foot (string)
        - total_career_goals (number, approximate)
        - total_career_assists (number, approximate)
        - total_matches (number, approximate)
        - career_clubs (array of strings, chronological order)
        
        Trophies section (Include count like "Champions League x4" if > 1):
        - trophies_club (array of strings, major club titles only)
        - trophies_national (array of strings, major national team titles)
        - awards_individual (array of strings, major individual awards like Ballon d'Or)

        Strictly JSON. No Markdown.
    `;

    const requestBody = {
        contents: [{
            parts: [{ text: prompt }]
        }]
    };

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) { throw new Error(response.status); }

        const data = await response.json();
        if (!data.candidates || data.candidates.length === 0) return getDefaultStats();

        let textResponse = data.candidates[0].content.parts[0].text;

        textResponse = textResponse.replace(/```json/g, "").replace(/```/g, "").trim();
        const startIndex = textResponse.indexOf('{');
        const endIndex = textResponse.lastIndexOf('}');
        if (startIndex !== -1 && endIndex !== -1) {
            textResponse = textResponse.substring(startIndex, endIndex + 1);
        }

        return JSON.parse(textResponse);

    } catch (error) {
        console.error("Gemini Error:", error);
        return getDefaultStats();
    }
}

function getDefaultStats() {
    return {
        current_club: "Н/Д",
        position: "Н/Д",
        country_name: "Н/Д",
        age: 0,
        preferred_foot: "-",
        total_career_goals: 0,
        total_career_assists: 0,
        total_matches: 0,
        career_clubs: [],
        trophies_club: [],
        trophies_national: [],
        awards_individual: []
    };
}