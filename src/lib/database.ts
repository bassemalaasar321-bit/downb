// نظام قاعدة بيانات بديل للإنتاج
interface Game {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  downloadLink: string;
  category: string;
  platforms?: string;
  systemReqs?: string;
  gameSpecs?: string;
  views: number;
  createdAt: string;
}

// استخدام localStorage في المتصفح أو memory في الخادم
let gamesData: Game[] = [];
let nextId = 1;

// تحميل البيانات الأولية
function initializeData() {
  if (typeof window !== 'undefined') {
    // في المتصفح
    const stored = localStorage.getItem('games-data');
    if (stored) {
      const parsed = JSON.parse(stored);
      gamesData = parsed.games || [];
      nextId = parsed.nextId || 1;
    }
  } else {
    // في الخادم - استخدام البيانات الافتراضية
    if (gamesData.length === 0) {
      gamesData = [
        {
          id: 1,
          title: "Call of Duty: Modern Warfare",
          description: "لعبة إطلاق نار من منظور الشخص الأول مع قصة مثيرة ومعارك ملحمية",
          imageUrl: "/icon.jpg",
          downloadLink: "https://example.com/download/cod",
          category: "ACTION",
          platforms: "Windows, PlayStation, Xbox",
          systemReqs: "Windows 10, 8GB RAM, GTX 1060",
          gameSpecs: "حجم اللعبة: 175GB، دعم 4K، معدل إطارات عالي",
          views: 0,
          createdAt: new Date().toISOString()
        }
      ];
      nextId = 2;
    }
  }
}

// حفظ البيانات
function saveData() {
  if (typeof window !== 'undefined') {
    localStorage.setItem('games-data', JSON.stringify({
      games: gamesData,
      nextId: nextId
    }));
  }
}

// إضافة لعبة
export function addGame(gameData: Omit<Game, 'id' | 'views' | 'createdAt'>): Game {
  initializeData();
  
  const newGame: Game = {
    ...gameData,
    id: nextId++,
    views: 0,
    createdAt: new Date().toISOString()
  };
  
  gamesData.push(newGame);
  saveData();
  
  return newGame;
}

// البحث في الألعاب
export function searchGames(options: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  exclude?: number;
}): { games: Game[]; totalCount: number; totalPages: number } {
  initializeData();
  
  const { search, category, page = 1, limit = 12, exclude } = options;
  
  let filteredGames = [...gamesData];
  
  if (search) {
    filteredGames = filteredGames.filter(game => 
      game.title.toLowerCase().includes(search.toLowerCase()) ||
      game.description.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  if (category) {
    filteredGames = filteredGames.filter(game => game.category === category);
  }
  
  if (exclude) {
    filteredGames = filteredGames.filter(game => game.id !== exclude);
  }
  
  filteredGames.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  const totalCount = filteredGames.length;
  const totalPages = Math.ceil(totalCount / limit);
  
  const startIndex = (page - 1) * limit;
  const paginatedGames = filteredGames.slice(startIndex, startIndex + limit);
  
  return {
    games: paginatedGames,
    totalCount,
    totalPages
  };
}

// الحصول على لعبة بالـ ID
export function getGameById(id: number): Game | null {
  initializeData();
  return gamesData.find(g => g.id === id) || null;
}

// حذف لعبة
export function deleteGame(id: number): boolean {
  initializeData();
  const index = gamesData.findIndex(g => g.id === id);
  if (index !== -1) {
    gamesData.splice(index, 1);
    saveData();
    return true;
  }
  return false;
}

// تحديث لعبة
export function updateGame(id: number, updates: Partial<Omit<Game, 'id' | 'createdAt'>>): Game | null {
  initializeData();
  const index = gamesData.findIndex(g => g.id === id);
  if (index !== -1) {
    gamesData[index] = { ...gamesData[index], ...updates };
    saveData();
    return gamesData[index];
  }
  return null;
}

// زيادة المشاهدات
export function incrementViews(id: number): boolean {
  initializeData();
  const game = gamesData.find(g => g.id === id);
  if (game) {
    game.views = (game.views || 0) + 1;
    saveData();
    return true;
  }
  return false;
}

// الألعاب الرائجة
export function getTrendingGames(limit: number = 6): Game[] {
  initializeData();
  return [...gamesData]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, limit);
}