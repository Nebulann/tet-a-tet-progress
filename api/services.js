// API для получения статуса сервисов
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
    const services = getServicesStatus();
    res.status(200).json(services);
  } catch (error) {
    console.error('Ошибка при получении статуса сервисов:', error);
    res.status(500).json({ error: 'Не удалось загрузить статус сервисов' });
  }
}

function getServicesStatus() {
  const services = {
    frontend: {
      name: 'Frontend (React)',
      status: 'development',
      port: 3000,
      description: 'React приложение с PWA поддержкой',
      progress: 'Разработка основных компонентов'
    },
    backend: {
      name: 'Backend (Kotlin/Ktor)',
      status: 'development', 
      port: 8080,
      description: 'API сервер на Kotlin с JWT авторизацией',
      progress: 'Настройка API эндпоинтов'
    },
    database: {
      name: 'Database (MongoDB)',
      status: 'development',
      port: 27017,
      description: 'MongoDB с Replica Set конфигурацией',
      progress: 'Проектирование схемы данных'
    },
    progressServer: {
      name: 'Progress Server',
      status: 'running',
      port: 4000,
      description: 'Сервер мониторинга прогресса разработки',
      progress: 'Онлайн версия на Vercel'
    },
    deployment: {
      name: 'Deployment',
      status: 'development',
      port: null,
      description: 'Docker контейнеризация и CI/CD',
      progress: 'Настройка окружения разработки'
    }
  };

  return services;
}
