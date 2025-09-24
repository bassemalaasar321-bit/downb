// قاعدة بيانات Supabase مجانية ومشتركة
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

interface Game {
  id?: number;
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

export async function addGame(gameData: Omit<Game, 'id' | 'views' | 'createdAt'>) {
  const { data, error } = await supabase
    .from('games')
    .insert([{
      ...gameData,
      views: 0,
      createdAt: new Date().toISOString()
    }])
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function getGames(options: {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  exclude?: number;
}) {
  let query = supabase.from('games').select('*', { count: 'exact' })
  
  if (options.search) {
    query = query.or(`title.ilike.%${options.search}%,description.ilike.%${options.search}%`)
  }
  
  if (options.category) {
    query = query.eq('category', options.category)
  }
  
  if (options.exclude) {
    query = query.neq('id', options.exclude)
  }
  
  const limit = options.limit || 12
  const page = options.page || 1
  const from = (page - 1) * limit
  const to = from + limit - 1
  
  query = query.order('createdAt', { ascending: false }).range(from, to)
  
  const { data, error, count } = await query
  
  if (error) throw error
  
  return {
    games: data || [],
    totalCount: count || 0,
    totalPages: Math.ceil((count || 0) / limit)
  }
}

export async function getGameById(id: number) {
  const { data, error } = await supabase
    .from('games')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) throw error
  return data
}

export async function updateGame(id: number, updates: Partial<Game>) {
  const { data, error } = await supabase
    .from('games')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function deleteGame(id: number) {
  const { error } = await supabase
    .from('games')
    .delete()
    .eq('id', id)
  
  if (error) throw error
  return true
}

export async function incrementViews(id: number) {
  const { error } = await supabase.rpc('increment_views', { game_id: id })
  if (error) throw error
  return true
}

export async function getTrendingGames(limit: number = 6) {
  const { data, error } = await supabase
    .from('games')
    .select('*')
    .order('views', { ascending: false })
    .limit(limit)
  
  if (error) throw error
  return data || []
}