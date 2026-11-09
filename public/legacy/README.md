# Legacy activity pages

The legacy HTML activities are served from this folder by the shared Blossom activity frame.

The shared frame fills the browser viewport and places Home, the activity title, and Info in a floating control panel above the activity. The homepage activity cards are text-only.

The shared `legacy-activity.js` script adds a read-aloud button to each activity card. It uses browser speech synthesis, reads the question and answer choices, and provides a stop control. Words found in `legacy-dictionary.js` are underlined and can be selected to open a definition, part of speech, example, and pronunciation control.

`legacy-dictionary.js` is the shared local dictionary used by the activity enhancements and the Kids Dictionary page. Add new entries there using the same fields: `word`, `partOfSpeech`, `definition`, and `example`.

The original exercise logic in the archived HTML pages is preserved. The Spellings card remains a placeholder because the supplied archive did not contain a spelling activity.
