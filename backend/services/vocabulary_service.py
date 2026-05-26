class VocabularyService:
    AGE_GROUPS = {
        "toddler": {"min_age": 2, "max_age": 4},
        "early": {"min_age": 5, "max_age": 7},
        "middle": {"min_age": 8, "max_age": 12},
    }

    VOCABULARY_GUIDELINES = {
        "toddler": (
            "VOCABULARY RULES FOR TODDLER (age 2-4):\n"
            "- Use only simple, concrete words (max 3-4 syllables)\n"
            "- Very short sentences (5-8 words maximum)\n"
            "- Repetition is encouraged — repeat key phrases\n"
            "- Use onomatopoeia freely (buzz, splash, whoosh, pop, zoom)\n"
            "- Only concrete concepts — no abstract ideas\n"
            "- Familiar objects and animals only\n"
            "- Warm, soothing tone throughout\n"
            "- Total story: 300-400 words"
        ),
        "early": (
            "VOCABULARY RULES FOR EARLY READER (age 5-7):\n"
            "- Simple vocabulary with occasional new words explained by context\n"
            "- Sentences 8-12 words long\n"
            "- Action-heavy storytelling with lots of dialogue\n"
            "- Characters should express feelings simply\n"
            "- Use vivid, sensory descriptions (colors, sounds, textures)\n"
            "- Short paragraphs (2-3 sentences each)\n"
            "- Total story: 500-700 words"
        ),
        "middle": (
            "VOCABULARY RULES FOR MIDDLE READER (age 8-12):\n"
            "- Richer vocabulary with compound sentences\n"
            "- Metaphors and similes are welcome\n"
            "- More complex plot with mild tension and conflict\n"
            "- Characters can have nuanced emotions and growth\n"
            "- Descriptive world-building encouraged\n"
            "- Can handle suspense with clear resolution\n"
            "- Total story: 700-1000 words"
        ),
    }

    LENGTH_SETTINGS = {
        "short": {"pages": 5, "word_target": 400, "read_time": 5},
        "medium": {"pages": 8, "word_target": 650, "read_time": 8},
        "long": {"pages": 12, "word_target": 900, "read_time": 12},
    }

    @staticmethod
    def get_age_group(age: int) -> str:
        if age <= 4:
            return "toddler"
        elif age <= 7:
            return "early"
        else:
            return "middle"

    @classmethod
    def get_vocabulary_guidelines(cls, age: int) -> str:
        age_group = cls.get_age_group(age)
        return cls.VOCABULARY_GUIDELINES[age_group]

    @classmethod
    def get_length_settings(cls, length: str) -> dict:
        return cls.LENGTH_SETTINGS.get(length, cls.LENGTH_SETTINGS["medium"])
