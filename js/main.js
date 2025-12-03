document.getElementById("compareBtn").addEventListener("click", async () => {
    const name1 = document.getElementById("player1").value.trim();
    const name2 = document.getElementById("player2").value.trim();
    const resultsDiv = document.getElementById("results");

    if (!name1 || !name2) {
        alert("Будь ласка, введіть два імена футболістів.");
        return;
    }

    //  Показуємо користувачу, що йде завантаження
    resultsDiv.innerHTML = '<div class="loading">⚽ Завантаження даних...</div>';

    //  Паралельно запускаємо пошук для обох гравців
    const [p1, p2] = await Promise.all([
        getFullPlayerData(name1),
        getFullPlayerData(name2)
    ]);

    renderPlayers(p1, p2);
});

//  Дозволяємо натискати Enter для порівняння
document.querySelectorAll('input').forEach(input => {
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('compareBtn').click();
        }
    });
});

//  Функція, що об'єднує два API
async function getFullPlayerData(queryName) {
    //  Шукаємо в Knowledge Graph (щоб отримати фото, точне ім'я та ID)
    const kgData = await fetchKGData(queryName);

    if (!kgData) return null;

    //  Якщо знайшли, беремо точне ім'я (наприклад "Leo Messi" -> "Lionel Messi")
    //  і просимо статистику у Gemini
    const geminiStats = await fetchGeminiStats(kgData.name);

    //  Об'єднуємо все в один об'єкт
    return {
        ...kgData,      //  name, description, image, etc.
        stats: geminiStats //   goals, club, trophies
    };
}