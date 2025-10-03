// API для получения прогресса проекта
// Vercel Serverless Function

export default async function handler(req, res) {
  // Устанавливаем CORS заголовки
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    // Получаем данные о прогрессе
    const progressData = await getProjectProgress();
    
    res.status(200).json(progressData);
  } catch (error) {
    console.error('Ошибка при получении прогресса:', error);
    res.status(500).json({ 
      error: 'Не удалось загрузить данные о прогрессе',
      totalTasks: 0,
      completedTasks: 0,
      progressPercent: 0,
      categories: {},
      lastUpdated: new Date().toISOString()
    });
  }
}

async function getProjectProgress() {
  try {
    // Попытка получить TODO.md из GitHub API
    const todoContent = await fetchTodoFromGitHub();
    
    if (todoContent) {
      return parseProgressFromTodo(todoContent);
    } else {
      // Fallback к статичным данным
      return getStaticProgressData();
    }
  } catch (error) {
    console.error('Ошибка при получении данных:', error);
    return getStaticProgressData();
  }
}

async function fetchTodoFromGitHub() {
  try {
    // Если есть переменная окружения с GitHub токеном и репозиторием
    const githubToken = process.env.GITHUB_TOKEN;
    const githubRepo = process.env.GITHUB_REPO; // формат: "owner/repo"
    
    if (!githubToken || !githubRepo) {
      console.log('GitHub токен или репозиторий не настроены, используем статичные данные');
      return null;
    }

    const response = await fetch(`https://api.github.com/repos/${githubRepo}/contents/TODO.md`, {
      headers: {
        'Authorization': `token ${githubToken}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });

    if (!response.ok) {
      console.log('Не удалось получить TODO.md из GitHub');
      return null;
    }

    const data = await response.json();
    const content = Buffer.from(data.content, 'base64').toString('utf8');
    return content;
  } catch (error) {
    console.error('Ошибка при получении данных из GitHub:', error);
    return null;
  }
}

function parseProgressFromTodo(todoContent) {
  // Подсчет задач
  const totalTasks = (todoContent.match(/- \[[ x]\]/g) || []).length;
  const completedTasks = (todoContent.match(/- \[x\]/g) || []).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // Анализ по категориям
  const categories = {
    critical: {
      name: 'Критичные задачи',
      total: 0,
      completed: 0,
      section: '🔴 Критичные задачи'
    },
    important: {
      name: 'Важные задачи',
      total: 0,
      completed: 0,
      section: '🟡 Важные задачи'
    },
    optional: {
      name: 'Желательные задачи',
      total: 0,
      completed: 0,
      section: '🟢 Желательные задачи'
    },
    features: {
      name: 'Новые функции',
      total: 0,
      completed: 0,
      section: '🔵 Новые функции'
    }
  };

  // Парсинг по секциям
  const sections = todoContent.split(/##\s+/);
  sections.forEach(section => {
    if (section.includes('🔴 Критичные задачи')) {
      categories.critical.total = (section.match(/- \[[ x]\]/g) || []).length;
      categories.critical.completed = (section.match(/- \[x\]/g) || []).length;
    } else if (section.includes('🟡 Важные задачи')) {
      categories.important.total = (section.match(/- \[[ x]\]/g) || []).length;
      categories.important.completed = (section.match(/- \[x\]/g) || []).length;
    } else if (section.includes('🟢 Желательные задачи')) {
      categories.optional.total = (section.match(/- \[[ x]\]/g) || []).length;
      categories.optional.completed = (section.match(/- \[x\]/g) || []).length;
    } else if (section.includes('🔵 Новые функции')) {
      categories.features.total = (section.match(/- \[[ x]\]/g) || []).length;
      categories.features.completed = (section.match(/- \[x\]/g) || []).length;
    }
  });

  return {
    totalTasks,
    completedTasks,
    progressPercent,
    categories,
    lastUpdated: new Date().toISOString()
  };
}

function getStaticProgressData() {
  // Статичные данные для демонстрации (обновляйте вручную)
  return {
    totalTasks: 282,
    completedTasks: 45,
    progressPercent: 16,
    categories: {
      critical: {
        name: 'Критичные задачи',
        total: 18,
        completed: 8,
        section: '🔴 Критичные задачи'
      },
      important: {
        name: 'Важные задачи',
        total: 38,
        completed: 15,
        section: '🟡 Важные задачи'
      },
      optional: {
        name: 'Желательные задачи',
        total: 70,
        completed: 12,
        section: '🟢 Желательные задачи'
      },
      features: {
        name: 'Новые функции',
        total: 58,
        completed: 5,
        section: '🔵 Новые функции'
      }
    },
    lastUpdated: new Date().toISOString(),
    dataSource: 'static'
  };
}
