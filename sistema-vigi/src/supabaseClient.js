import { createClient } from '@supabase/supabase-js'

// A PRIMEIRA linha é a URL (o link curto)
const supabaseUrl = 'https://lrbjynsxnktaamimwubr.supabase.co' 
// (Eu vi esse link no seu erro do console, então sua URL parece estar certa!)

// A SEGUNDA linha é a CHAVE GIGANTE (aquela sb_publishable...)
const supabaseKey = 'sb_publishable_tpdrb0WvvQsq6bMbwmkQnQ_vXH8s2Nk'

export const supabase = createClient(supabaseUrl, supabaseKey)