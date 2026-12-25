// Full emoji picker (emoji-picker-react). Loaded lazily from the chat composer.
import EmojiPicker, { Categories, EmojiStyle, Theme, SuggestionMode } from 'emoji-picker-react'

const CATEGORIES = [
  { category: Categories.SUGGESTED, name: 'בשימוש לאחרונה' },
  { category: Categories.SMILEYS_PEOPLE, name: 'סמיילים ואנשים' },
  { category: Categories.ANIMALS_NATURE, name: 'חיות וטבע' },
  { category: Categories.FOOD_DRINK, name: 'אוכל ושתייה' },
  { category: Categories.TRAVEL_PLACES, name: 'נסיעות ומקומות' },
  { category: Categories.ACTIVITIES, name: 'פעילויות' },
  { category: Categories.OBJECTS, name: 'חפצים' },
  { category: Categories.SYMBOLS, name: 'סמלים' },
  { category: Categories.FLAGS, name: 'דגלים' },
]

export default function EmojiPanel({ onPick }: { onPick: (emoji: string) => void }) {
  return (
    <EmojiPicker
      onEmojiClick={e => onPick(e.emoji)}
      emojiStyle={EmojiStyle.NATIVE}
      theme={Theme.LIGHT}
      suggestedEmojisMode={SuggestionMode.RECENT}
      categories={CATEGORIES}
      width="100%"
      height={360}
      lazyLoadEmojis
      autoFocusSearch={false}
      previewConfig={{ showPreview: false }}
      searchPlaceholder="חיפוש אימוג׳י (באנגלית)"
      labels={{
        searchPlaceholder: 'חיפוש אימוג׳י (באנגלית)',
        searchLabel: 'חיפוש אימוג׳י',
        searchClear: 'ניקוי',
        searchResultsNone: 'לא נמצאו תוצאות',
        searchResults: 'תוצאות חיפוש',
        categoryNavigation: 'קטגוריות',
        loading: 'טוען…',
      }}
    />
  )
}
