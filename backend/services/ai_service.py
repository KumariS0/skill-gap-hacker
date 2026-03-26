import os
import json
import random
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

SYSTEM_PROMPT = """You are an expert career advisor and technical recruiter. 
Analyze the resume and target job, then respond ONLY with valid JSON — no markdown, no explanation, just pure JSON.

The JSON must follow this EXACT structure:
{
  "match_score": <integer 0-100>,
  "skills": [
    {
      "name": "<skill name>",
      "level": "<strong|needs_work|missing>",
      "note": "<brief one-line note>"
    }
  ],
  "roadmap": {
    "steps": [
      {
        "week": "<e.g. Week 1-2>",
        "title": "<step title>",
        "description": "<what to learn/do>",
        "resources": ["<resource 1>", "<resource 2>"]
      }
    ]
  }
}

Rules:
- Include 6-10 skills (mix of present and missing)
- Include 4-8 roadmap steps ordered by priority
- match_score must reflect realistic alignment
- Resources should be real (Coursera, YouTube, LeetCode, etc.)
"""


def _generate_demo_result(resume_text: str, target_job: str) -> dict:
    """Generates a realistic demo result when OpenAI is unavailable."""
    job_lower = target_job.lower()
    is_swe = any(k in job_lower for k in ["software", "engineer", "developer", "sde", "backend", "frontend", "fullstack"])
    is_data = any(k in job_lower for k in ["data", "analyst", "scientist", "ml", "machine learning", "ai"])
    is_devops = any(k in job_lower for k in ["devops", "cloud", "infra", "sre", "platform"])

    if is_data:
        skills = [
            {"name": "Python", "level": "strong", "note": "Solid scripting and data manipulation skills."},
            {"name": "SQL", "level": "strong", "note": "Strong querying and aggregation ability."},
            {"name": "Machine Learning", "level": "needs_work", "note": "Basics present; needs deeper model evaluation skills."},
            {"name": "Statistics & Probability", "level": "needs_work", "note": "Strengthen hypothesis testing and distributions."},
            {"name": "TensorFlow / PyTorch", "level": "missing", "note": "No deep learning framework experience found."},
            {"name": "Data Visualization (Tableau/Power BI)", "level": "missing", "note": "Business communication via charts is expected."},
            {"name": "Big Data (Spark, Hadoop)", "level": "missing", "note": "Large-scale data processing is a key differentiator."},
        ]
        steps = [
            {"week": "Week 1-2", "title": "Statistics Foundations", "description": "Study probability, distributions, hypothesis testing, and A/B testing fundamentals.", "resources": ["Khan Academy Statistics", "StatQuest on YouTube"]},
            {"week": "Week 3-4", "title": "Machine Learning Mastery", "description": "Work through supervised and unsupervised ML algorithms with scikit-learn.", "resources": ["Coursera ML Specialization (Andrew Ng)", "Kaggle Learn"]},
            {"week": "Week 5-6", "title": "Deep Learning Intro", "description": "Learn PyTorch basics and build your first neural network.", "resources": ["fast.ai", "PyTorch official docs"]},
            {"week": "Week 7-8", "title": "Data Visualization", "description": "Build dashboards with Tableau or Power BI and practice storytelling with data.", "resources": ["Tableau Public", "Microsoft Power BI tutorials"]},
            {"week": "Week 9-10", "title": "Capstone Project", "description": "Complete an end-to-end data science project and publish on GitHub + Kaggle.", "resources": ["Kaggle competitions", "GitHub"]},
        ]
        score = random.randint(52, 67)

    elif is_devops:
        skills = [
            {"name": "Linux & Bash", "level": "strong", "note": "Comfortable with scripting and CLI tools."},
            {"name": "Docker", "level": "strong", "note": "Container fundamentals well covered."},
            {"name": "Kubernetes", "level": "needs_work", "note": "Basic K8s knowledge; needs production-grade exposure."},
            {"name": "CI/CD Pipelines", "level": "needs_work", "note": "Strengthen GitHub Actions / Jenkins workflows."},
            {"name": "Terraform (IaC)", "level": "missing", "note": "Infrastructure as Code is must-have for this role."},
            {"name": "AWS / Azure / GCP", "level": "missing", "note": "No cloud certifications detected in resume."},
        ]
        steps = [
            {"week": "Week 1-2", "title": "Kubernetes Deep Dive", "description": "Study pods, deployments, services, and helm charts.", "resources": ["KodeKloud", "Kubernetes official docs"]},
            {"week": "Week 3-4", "title": "Terraform & IaC", "description": "Provision AWS infrastructure using Terraform modules.", "resources": ["Terraform tutorials on HashiCorp Learn", "FreeCodeCamp Terraform"]},
            {"week": "Week 5-6", "title": "Cloud Certification", "description": "Prepare for AWS Solutions Architect Associate exam.", "resources": ["A Cloud Guru", "AWS Skill Builder"]},
            {"week": "Week 7-8", "title": "CI/CD Mastery", "description": "Build a full GitOps pipeline using GitHub Actions + ArgoCD.", "resources": ["GitHub Actions docs", "TechWorld with Nana on YouTube"]},
        ]
        score = random.randint(55, 70)

    else:  # Default: Software Engineer
        skills = [
            {"name": "Data Structures & Algorithms", "level": "needs_work", "note": "Practice LeetCode Medium problems consistently."},
            {"name": "System Design", "level": "missing", "note": "Critical for senior/mid-level interviews — not covered in resume."},
            {"name": "Python / Java", "level": "strong", "note": "Strong proficiency demonstrated through projects."},
            {"name": "REST APIs", "level": "strong", "note": "Good backend experience with API design."},
            {"name": "Databases (SQL/NoSQL)", "level": "needs_work", "note": "Strengthen indexing, transactions, and query optimization."},
            {"name": "Git & Version Control", "level": "strong", "note": "Standard collaboration workflows in place."},
            {"name": "Cloud Basics (AWS/GCP)", "level": "missing", "note": "Cloud exposure expected even for entry-level roles."},
            {"name": "Testing & CI/CD", "level": "needs_work", "note": "Add unit tests and automate deployments."},
        ]
        steps = [
            {"week": "Week 1-3", "title": "DSA Bootcamp", "description": "Solve 2 LeetCode problems daily: arrays, strings, trees, graphs, dynamic programming.", "resources": ["LeetCode", "NeetCode.io", "Striver's A2Z DSA Sheet"]},
            {"week": "Week 4-5", "title": "System Design Fundamentals", "description": "Learn load balancing, caching, databases at scale, and microservices.", "resources": ["System Design Primer (GitHub)", "Gaurav Sen on YouTube"]},
            {"week": "Week 6-7", "title": "Cloud Fundamentals", "description": "Get hands-on with AWS services: EC2, S3, Lambda, RDS.", "resources": ["AWS Free Tier", "A Cloud Guru", "freeCodeCamp AWS course"]},
            {"week": "Week 8", "title": "Testing & CI/CD", "description": "Add pytest/JUnit tests to your projects. Set up GitHub Actions pipeline.", "resources": ["GitHub Actions docs", "pytest docs"]},
            {"week": "Week 9-10", "title": "Mock Interviews", "description": "Practice 2 mock interviews per week. Focus on communication and code quality.", "resources": ["Pramp", "interviewing.io", "Exponent"]},
        ]
        score = random.randint(58, 72)

    return {
        "match_score": score,
        "skills": skills,
        "roadmap": {"steps": steps}
    }


async def analyze_gap(resume_text: str, target_job: str) -> dict:
    user_message = f"""Resume:
{resume_text[:3000]}

Target Job:
{target_job}

Analyze the skill gap and generate the learning roadmap."""

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message}
            ],
            temperature=0.4,
            max_tokens=2000
        )

        raw = response.choices[0].message.content.strip()
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]

        return json.loads(raw)

    except json.JSONDecodeError:
        raise ValueError("AI returned invalid JSON. Please try again.")

    except Exception as e:
        err_str = str(e)
        # Quota / billing / rate limit → use smart demo fallback
        if "insufficient_quota" in err_str or "429" in err_str or "402" in err_str or "billing" in err_str.lower():
            return _generate_demo_result(resume_text, target_job)
        raise RuntimeError(f"AI analysis failed: {err_str}")
