function renderPlayers(player1, player2) {
    const resultsDiv = document.getElementById("results");

    if (!player1 || !player2) {
        resultsDiv.innerHTML = `<div class="error">❌ Не вдалося знайти гравця. Перевірте правильність імені.</div>`;
        return;
    }

    resultsDiv.innerHTML = `
        ${renderCard(player1)}
        <div class="vs-badge">VS</div>
        ${renderCard(player2)}
    `;
}

//  Допоміжна функція для рендеру списку, щоб не дублювати код
function renderTrophyList(title, items) {
    if (!items || items.length === 0) return '';

    const listHtml = items.map(item => `<li>${item}</li>`).join('');
    return `
        <div class="trophy-category">
            <div class="trophy-title">${title}</div>
            <ul>${listHtml}</ul>
        </div>
    `;
}

function renderCard(player) {
    const imageUrl = player.image ? player.image.contentUrl : 'https://via.placeholder.com/180';
    const s = player.stats;

    //  Формуємо списки клубів
    const clubsStr = s.career_clubs && s.career_clubs.length > 0
        ? s.career_clubs.join(' → ')
        : '-';

    //  Формуємо 3 блоки трофеїв
    const clubTrophiesHtml = renderTrophyList("Клубні трофеї", s.trophies_club);
    const nationalTrophiesHtml = renderTrophyList("Збірна", s.trophies_national);
    const individualAwardsHtml = renderTrophyList("Особисті нагороди", s.awards_individual);

    return `
        <div class="player-card">
            <div class="card-header">
                <img src="${imageUrl}" alt="${player.name}">
                <h2>${player.name}</h2>
                <div class="badges">
                    <span class="badge">${s.position}</span>
                    <span class="badge">${s.age} років</span>
                </div>
            </div>
            
            <div class="card-body">
                <div class="stat-group">
                    <div class="stat-row">
                        <span class="label">Клуб:</span>
                        <span class="value">${s.current_club}</span>
                    </div>
                    <div class="stat-row">
                        <span class="label">Країна:</span>
                        <span class="value">${s.country_name}</span>
                    </div>
                    <div class="stat-row">
                        <span class="label">Нога:</span>
                        <span class="value">${s.preferred_foot}</span>
                    </div>
                </div>

                <div class="stat-divider">Статистика</div>

                <div class="stats-main">
                    <div class="stat-box">
                        <span class="stat-num">${s.total_career_goals}</span>
                        <span class="stat-lbl">Голів</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-num">${s.total_career_assists}</span>
                        <span class="stat-lbl">Асистів</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-num">${s.total_matches}</span>
                        <span class="stat-lbl">Матчів</span>
                    </div>
                </div>

                <div class="clubs-section">
                    <strong>Кар'єра:</strong>
                    <p>${clubsStr}</p>
                </div>
                
                <div class="stat-divider">Досягнення</div>
                
                <div class="trophies-container">
                    ${clubTrophiesHtml || '<div class="no-data">Немає великих трофеїв</div>'}
                    ${nationalTrophiesHtml}
                    ${individualAwardsHtml}
                </div>

                <div class="wiki-link">
                    <a href="${player.detailedDescription?.url || '#'}" target="_blank">Детальніше →</a>
                </div>
            </div>
        </div>
    `;
}