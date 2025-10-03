// API для получения полного статуса проекта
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
    // Получаем данные из других API функций
    const progress = await getProjectProgress();
    const services = getServicesStatus();
    
    const fullStatus = {
      project: {
        name: 'Тет-а-тет - Приложение для знакомств',
        version: '0.0.1',
        status: 'В разработке',
        startDate: '2025-10-01',
        estimatedCompletion: '2025-11-15',
        description: 'Современное fullstack веб-приложение для знакомств с PWA поддержкой'
      },
      progress,
      services,
      timestamp: new Date().toISOString(),
      environment: 'vercel-production'
    };
    
    res.status(200).json(fullStatus);
  } catch (error) {
    console.error('Ошибка при получении полного статуса:', error);
    res.status(500).json({ 
      error: 'Не удалось загрузить данные о статусе проекта',
      timestamp: new Date().toISOString()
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
    const githubToken = process.env.GITHUB_TOKEN;
    const githubRepo = process.env.GITHUB_REPO;
    
    if (!githubToken || !githubRepo) {
      return null;
    }

    const response = await fetch(`https://api.github.com/repos/${githubRepo}/contents/TODO.md`, {
      headers: {
        'Authorization': `token ${githubToken}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const content = Buffer.from(data.content, 'base64').toString('utf8');
    return content;
  } catch (error) {
    return null;
  }
}

function parseProgressFromTodo(todoContent) {
  const totalTasks = (todoContent.match(/- \[[ x]\]/g) || []).length;
  const completedTasks = (todoContent.match(/- \[x\]/g) || []).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const categories = {
    critical: { name: 'Критичные задачи', total: 0, completed: 0 },
    important: { name: 'Важные задачи', total: 0, completed: 0 },
    optional: { name: 'Желательные задачи', total: 0, completed: 0 },
    features: { name: 'Новые функции', total: 0, completed: 0 }
  };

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
    lastUpdated: new Date().toISOString(),
    dataSource: 'github'
  };
}

function getStaticProgressData() {
  return {
    totalTasks: 282,
    completedTasks: 45,
    progressPercent: 16,
    categories: {
      critical: { name: 'Критичные задачи', total: 18, completed: 8 },
      important: { name: 'Важные задачи', total: 38, completed: 15 },
      optional: { name: 'Желательные задачи', total: 70, completed: 12 },
      features: { name: 'Новые функции', total: 58, completed: 5 }
    },
    lastUpdated: new Date().toISOString(),
    dataSource: 'static'
  };
}

function getServicesStatus() {
  return {
    frontend: {
      name: 'Frontend (React)',
      status: 'development',
      port: 3000,
      description: 'React приложение с PWA поддержкой'
    },
    backend: {
      name: 'Backend (Kotlin/Ktor)',
      status: 'development', 
      port: 8080,
      description: 'API сервер на Kotlin с JWT авторизацией'
    },
    database: {
      name: 'Database (MongoDB)',
      status: 'development',
      port: 27017,
      description: 'MongoDB с Replica Set конфигурацией'
    },
    progressServer: {
      name: 'Progress Server',
      status: 'running',
      port: 4000,
      description: 'Сервер мониторинга прогресса (Vercel)'
    }
  };
}
