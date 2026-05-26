import json
import re
import logging
import random
from typing import Optional
from services.llm_service import LLMService
from services.vocabulary_service import VocabularyService
from schemas.llm import LLMResponse

logger = logging.getLogger(__name__)

THEMES = ["adventure", "fantasy", "animals", "friendship", "space", "underwater", "magic", "mystery", "humor"]
MORALS = [
    "The importance of honesty",
    "Being kind to others",
    "Having courage in difficult times",
    "The joy of sharing",
    "Never giving up (perseverance)",
    "Being grateful for what you have",
    "Understanding others' feelings (empathy)",
    "Taking responsibility for your actions",
    "The power of creativity",
    "Being different is OK",
]


class StoryArcState:
    STATES = ["INTRO", "CHALLENGE", "RISING_ACTION", "CLIMAX", "RESOLUTION", "MORAL"]

    @staticmethod
    def validate_arc(story_text: str) -> list:
        missing = []
        text_lower = story_text.lower()
        word_count = len(story_text.split())

        # Simple heuristic checks for story arc completeness
        if word_count < 50:
            missing.append("INTRO")
        # Check for conflict/challenge indicators
        challenge_words = ["but", "however", "suddenly", "problem", "trouble", "challenge", "oh no", "worried"]
        if not any(w in text_lower for w in challenge_words):
            missing.append("CHALLENGE")
        # Check for resolution indicators
        resolution_words = ["finally", "at last", "solved", "figured out", "realized", "understood", "learned"]
        if not any(w in text_lower for w in resolution_words):
            missing.append("RESOLUTION")

        return missing


class StoryGenerationService:
    def __init__(self, llm_service: LLMService):
        self.llm_service = llm_service
        self.vocab_service = VocabularyService()

    def generate_story(
        self,
        child_name: str,
        age: int,
        theme: str,
        moral_lesson: str,
        characters: list,
        settings: list,
        disliked_elements: list,
        length: str = "medium",
        surprise_me: bool = False,
    ) -> dict:
        if surprise_me:
            theme = random.choice(THEMES)
            moral_lesson = random.choice(MORALS)

        age_group = self.vocab_service.get_age_group(age)
        vocabulary_guidelines = self.vocab_service.get_vocabulary_guidelines(age)
        length_settings = self.vocab_service.get_length_settings(length)

        # Step 1: Story Planning
        story_plan = self._plan_story(
            child_name, age, age_group, theme, moral_lesson,
            characters, settings, disliked_elements, vocabulary_guidelines
        )

        # Step 2: Write Full Story
        full_story_text = self._write_story(
            child_name, age, story_plan, vocabulary_guidelines,
            length_settings, disliked_elements
        )

        # Step 3: Parse Pages
        pages = self._parse_pages(full_story_text)

        # Step 4: Validate story arc
        missing_states = StoryArcState.validate_arc(full_story_text)
        if "RESOLUTION" in missing_states or "MORAL" in missing_states:
            full_story_text = self._patch_story_ending(
                full_story_text, child_name, age, moral_lesson, vocabulary_guidelines
            )
            pages = self._parse_pages(full_story_text)

        # Step 5: Check disliked elements
        clean_text = self._filter_disliked(full_story_text, disliked_elements)
        if clean_text != full_story_text:
            # Regenerate if disliked elements found
            full_story_text = self._write_story(
                child_name, age, story_plan, vocabulary_guidelines,
                length_settings, disliked_elements
            )
            pages = self._parse_pages(full_story_text)

        # Build clean full text (without markers)
        clean_full_text = re.sub(r'\[PAGE_BREAK\]', '', full_story_text)
        clean_full_text = re.sub(r'\[SCENE:.*?\]', '', clean_full_text).strip()
        clean_full_text = re.sub(r'\n{3,}', '\n\n', clean_full_text)

        word_count = len(clean_full_text.split())
        read_time = round(word_count / 150, 1)

        title = story_plan.get("title", f"A Story for {child_name}")

        return {
            "title": title,
            "theme": theme,
            "moral_lesson": moral_lesson,
            "age_group": age_group,
            "full_text": clean_full_text,
            "pages": pages,
            "word_count": word_count,
            "estimated_read_time_minutes": read_time,
            "characters_used": story_plan.get("supporting_characters", characters),
            "llm_provider_used": "",  # Set by caller
        }

    def _plan_story(self, child_name, age, age_group, theme, moral_lesson,
                    characters, settings, disliked_elements, vocabulary_guidelines) -> dict:
        system_prompt = "You are a master children's story writer. Before writing, plan this story."
        user_content = f"""Child: {child_name}, age {age} ({age_group})
Theme: {theme}
Favorite characters/elements: {', '.join(characters) if characters else 'any'}
Preferred settings: {', '.join(settings) if settings else 'any magical place'}
Moral lesson: {moral_lesson}
Disliked elements (NEVER include): {', '.join(disliked_elements) if disliked_elements else 'none'}
Vocabulary level: {vocabulary_guidelines}

Create a story plan.
Return ONLY valid JSON (no markdown, no code blocks):
{{
  "title": "engaging story title",
  "protagonist": "main character name and description",
  "setting": "where the story takes place",
  "plot_summary": "3-sentence plot summary",
  "story_arc": ["opening scene", "challenge introduced", "attempt 1", "attempt 2", "resolution", "moral moment"],
  "supporting_characters": ["character 1", "character 2"],
  "mood": "whimsical|adventurous|cozy|exciting|funny"
}}"""

        try:
            response = self.llm_service.call_llm(system_prompt, user_content, temperature=0.7, max_tokens=1024)
            # Extract JSON from response
            content = response.content.strip()
            # Remove markdown code blocks if present
            content = re.sub(r'```json\s*', '', content)
            content = re.sub(r'```\s*', '', content)
            plan = json.loads(content)
            plan["_provider"] = response.provider
            return plan
        except (json.JSONDecodeError, Exception) as e:
            logger.warning(f"Story plan JSON parse failed: {e}, using default plan")
            return {
                "title": f"The Amazing Adventure of {child_name}",
                "protagonist": f"{child_name}, a brave and curious child",
                "setting": "a magical forest",
                "plot_summary": f"{child_name} goes on an adventure. They face a challenge. They learn {moral_lesson}.",
                "story_arc": ["opening", "challenge", "attempt 1", "attempt 2", "resolution", "moral"],
                "supporting_characters": characters if characters else ["a friendly owl"],
                "mood": "adventurous",
                "_provider": "fallback",
            }

    def _write_story(self, child_name, age, story_plan, vocabulary_guidelines,
                     length_settings, disliked_elements) -> str:
        system_prompt = f"You are writing a bedtime story for {child_name}, age {age}."
        user_content = f"""Story plan:
{json.dumps(story_plan, indent=2)}

Vocabulary guidelines:
{vocabulary_guidelines}

Write the complete story following these rules:
1. Length: {length_settings['word_target']} words
2. Use {child_name} as the protagonist
3. Divide into exactly {length_settings['pages']} pages — mark each with [PAGE_BREAK]
4. Each page: 2-4 paragraphs
5. After each page, add [SCENE: brief visual description for illustration]
6. End with the moral lesson shown through action, not stated directly
7. Bedtime tone: calming, wonder-filled, ends with the character going to sleep
8. NEVER include: {', '.join(disliked_elements) if disliked_elements else 'scary content, violence, adult themes'}

Write the story now. Begin immediately with the story text. Do NOT include any headers, titles, or "Page X" labels — just the story text with [PAGE_BREAK] and [SCENE: ...] markers."""

        response = self.llm_service.call_llm(system_prompt, user_content, temperature=0.85, max_tokens=4096)
        self._last_provider = response.provider
        return response.content

    def _parse_pages(self, story_text: str) -> list:
        # Split on PAGE_BREAK
        raw_pages = re.split(r'\[PAGE_BREAK\]', story_text)
        pages = []
        page_num = 1

        for raw_page in raw_pages:
            raw_page = raw_page.strip()
            if not raw_page:
                continue

            # Extract scene description
            scene_match = re.search(r'\[SCENE:\s*(.*?)\]', raw_page)
            scene_description = scene_match.group(1).strip() if scene_match else ""

            # Remove scene marker from text
            text = re.sub(r'\[SCENE:.*?\]', '', raw_page).strip()
            text = re.sub(r'\n{3,}', '\n\n', text)

            if text:
                pages.append({
                    "page_number": page_num,
                    "text": text,
                    "scene_description": scene_description,
                })
                page_num += 1

        # If no page breaks found, make the whole text one page
        if not pages and story_text.strip():
            pages.append({
                "page_number": 1,
                "text": re.sub(r'\[SCENE:.*?\]', '', story_text).strip(),
                "scene_description": "A magical scene unfolds",
            })

        return pages

    def _patch_story_ending(self, story_text, child_name, age, moral_lesson, vocabulary_guidelines) -> str:
        system_prompt = "You are completing a bedtime story that needs a proper ending."
        user_content = f"""The following story for {child_name} (age {age}) needs a better ending that:
1. Resolves the conflict
2. Shows the moral lesson ({moral_lesson}) through action
3. Ends with {child_name} going to sleep, feeling happy and safe

Vocabulary guidelines: {vocabulary_guidelines}

Current story (add a proper ending after the last paragraph):
{story_text[-1500:]}

Write ONLY the final 2-3 paragraphs to append. Include [SCENE: ...] at the end."""

        try:
            response = self.llm_service.call_llm(system_prompt, user_content, temperature=0.7, max_tokens=512)
            return story_text + "\n\n" + response.content
        except Exception:
            return story_text

    def _filter_disliked(self, story_text: str, disliked_elements: list) -> str:
        if not disliked_elements:
            return story_text
        text_lower = story_text.lower()
        for element in disliked_elements:
            if element.lower() in text_lower:
                return ""  # Signal that regeneration is needed
        return story_text

    def get_last_provider(self) -> str:
        return getattr(self, '_last_provider', 'unknown')
