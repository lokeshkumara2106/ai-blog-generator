
import json
import re

from crewai import Agent, Task, Crew, Process

from .crew_service import llm


carousel_agent = Agent(
    role="LinkedIn Carousel Content Strategist",
    goal=(
        "Transform blog articles into engaging, informative "
        "and professional LinkedIn carousel slides."
    ),
    backstory=(
        "You are an expert LinkedIn content strategist. "
        "You create concise, visually readable slides that "
        "communicate complex topics clearly."
    ),
    llm=llm,
    verbose=True
)


def generate_carousel(topic: str, blog: str):
    task = Task(
        description=f"""
        Convert the following blog into a LinkedIn carousel.

        TOPIC:
        {topic}

        BLOG:
        {blog}

        REQUIREMENTS:

        1. Generate exactly 8 slides.
        2. Slide 1 must have a compelling hook and title.
        3. Slides 2-7 should explain the most important ideas.
        4. Slide 8 should contain a conclusion and call to action.
        5. Keep each slide concise and easy to understand.
        6. Use simple, professional language.
        7. Do not invent facts that are not supported by the blog.
        8. Avoid long paragraphs.
        9. Make the content suitable for a LinkedIn audience.
        10. Return valid JSON only. Do not use Markdown code fences.

        REQUIRED JSON FORMAT:

        {{
            "slides": [
                {{
                    "title": "Slide title",
                    "content": "Short slide content",
                    "takeaway": "Optional key takeaway"
                }}
            ]
        }}
        """,
        expected_output=(
            "A valid JSON object containing exactly 8 LinkedIn "
            "carousel slides with title, content and takeaway."
        ),
        agent=carousel_agent
    )

    crew = Crew(
        agents=[carousel_agent],
        tasks=[task],
        process=Process.sequential,
        verbose=True
    )

    result = str(crew.kickoff()).strip()

    # Remove optional Markdown JSON fences
    result = re.sub(
        r"^```(?:json)?\s*|\s*```$",
        "",
        result,
        flags=re.IGNORECASE
    ).strip()

    # Extract JSON if the model returns extra text
    start = result.find("{")
    end = result.rfind("}")

    if start == -1 or end == -1:
        raise ValueError("The AI did not return valid JSON.")

    data = json.loads(result[start:end + 1])

    slides = data.get("slides", [])

    if len(slides) != 8:
        raise ValueError("The AI did not generate exactly 8 slides.")

    cleaned_slides = []

    for index, slide in enumerate(slides):
        title = str(slide.get("title", "")).strip()
        content = str(slide.get("content", "")).strip()
        takeaway = str(slide.get("takeaway", "")).strip()

        if not title or not content:
            raise ValueError("A slide is missing its title or content.")

        cleaned_slides.append({
            "slide_number": index + 1,
            "title": title,
            "content": content,
            "takeaway": takeaway
        })

    return cleaned_slides
