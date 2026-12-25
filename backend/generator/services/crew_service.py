
import os
from dotenv import load_dotenv

from crewai import Agent, Task, Crew, Process, LLM
from crewai_tools import SerperDevTool

# Workaround for Groq + CrewAI cache breakpoint
import crewai.llms.cache as crewai_cache
crewai_cache.mark_cache_breakpoint = lambda msg: msg

load_dotenv()

# Initialize tools and LLM
search_tool = SerperDevTool()

llm = LLM(
    model="openai/openai/gpt-oss-20b",
    custom_openai=True,
    base_url="https://api.groq.com/openai/v1",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.3
)

# Define agents
researcher = Agent(
    role="Senior Research Agent",
    goal="Research the topic and collect accurate, useful information.",
    backstory=(
        "You are an expert researcher. Collect key facts, "
        "trends, examples, and references from reliable sources."
    ),
    tools=[search_tool],
    llm=llm,
    verbose=True
)

analyst = Agent(
    role="Content Analyst Agent",
    goal="Analyze research and extract important insights.",
    backstory=(
        "You convert raw research into structured insights "
        "and a clear content outline."
    ),
    llm=llm,
    verbose=True
)

writer = Agent(
    role="Blog Writer Agent",
    goal="Write a beginner-friendly blog post.",
    backstory=(
        "You explain complex topics in simple language "
        "with practical examples."
    ),
    llm=llm,
    verbose=True
)

editor = Agent(
    role="Editor Agent",
    goal="Improve clarity, grammar, flow, and presentation.",
    backstory=(
        "You polish content and make it professional."
    ),
    llm=llm,
    verbose=True
)


def generate_blog(topic: str):

    research_task = Task(
        description=(
            f"Research the topic: {topic}. "
            "Collect facts, use cases, examples and references."
        ),
        expected_output="Structured research summary.",
        agent=researcher
    )

    analysis_task = Task(
        description=(
            f"Analyze research about {topic}. "
            "Create a blog outline with sections and key points."
        ),
        expected_output="Structured blog outline.",
        agent=analyst,
        context=[research_task]
    )

    writing_task = Task(
        description=(
            f"Write a beginner-friendly blog about {topic}. "
            "Use research and the analysis outline."
        ),
        expected_output="Complete blog post with headings and examples.",
        agent=writer,
        context=[research_task, analysis_task]
    )

    editing_task = Task(
        description=(
            "Review the blog. Fix grammar, improve flow, "
            "readability and final summary."
        ),
        expected_output="Final polished blog post.",
        agent=editor,
        context=[writing_task]
    )

    crew = Crew(
        agents=[researcher, analyst, writer, editor],
        tasks=[
            research_task,
            analysis_task,
            writing_task,
            editing_task
        ],
        process=Process.sequential,
        verbose=True
    )

    result = crew.kickoff()

    return str(result)
