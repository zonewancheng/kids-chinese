import { vocabulary } from './characters.js'

function generateCourses() {
  const courses = []
  let lessonCount = 1
  let globalCharId = 1

  for (const [categoryKey, category] of Object.entries(vocabulary)) {
    const wordsPerLesson = 8
    const totalWords = category.words.length
    const numLessons = Math.ceil(totalWords / wordsPerLesson)

    for (let lessonIndex = 0; lessonIndex < numLessons; lessonIndex++) {
      const startIdx = lessonIndex * wordsPerLesson
      const endIdx = Math.min(startIdx + wordsPerLesson, totalWords)
      const lessonWords = category.words.slice(startIdx, endIdx)

      const suffix = numLessons > 1 ? ` (${lessonIndex + 1}/${numLessons})` : ''

      courses.push({
        id: `lesson-${lessonCount}`,
        title: `第${lessonCount}课：${category.name}${suffix}`,
        description: `${category.name} · ${category.words.length}字`,
        icon: category.icon,
        category: categoryKey,
        words: lessonWords.map(word => ({
          id: `c${globalCharId++}`,
          char: word.char,
          pinyin: word.pinyin,
          meaning: word.meaning,
          stroke: word.stroke
        }))
      })

      lessonCount++
    }
  }

  return courses
}

export const courses = generateCourses()

export function getCharacterStats() {
  let stats = { total: 0 }
  
  for (const category of Object.values(vocabulary)) {
    stats.total += category.words.length
  }
  
  return stats
}