import sys
import json
import os
import warnings

# Suppress warnings to ensure stdout only contains valid JSON
warnings.filterwarnings("ignore")

# Force stdout to use UTF-8 encoding to avoid encoding issues with Indonesian text
sys.stdout.reconfigure(encoding='utf-8')

def main():
    # Parse inputs from CLI arguments
    query = sys.argv[1] if len(sys.argv) > 1 else ""
    location = sys.argv[2] if len(sys.argv) > 2 else ""
    job_type_arg = sys.argv[3] if len(sys.argv) > 3 else ""

    if not query.strip():
        print(json.dumps({"error": "Keyword/Query is required"}), file=sys.stderr)
        sys.exit(1)

    # Handle Indonesian location defaults
    # If location is empty or just "indonesia", search nationwide by setting location to "Indonesia"
    loc_clean = location.strip()
    if not loc_clean or loc_clean.lower() == "indonesia":
        loc_clean = "Indonesia"

    # Map job types if provided
    # JobSpy expected job types: 'fulltime', 'parttime', 'contract', 'internship', 'temporary'
    job_type = None
    if job_type_arg:
        jt_lower = job_type_arg.lower()
        if "full" in jt_lower:
            job_type = "fulltime"
        elif "part" in jt_lower:
            job_type = "parttime"
        elif "contract" in jt_lower:
            job_type = "contract"
        elif "intern" in jt_lower:
            job_type = "internship"
        elif "temp" in jt_lower:
            job_type = "temporary"

    try:
        from jobspy import scrape_jobs
        
        # Scrape jobs from Indeed and LinkedIn
        jobs = scrape_jobs(
            site_name=["indeed", "linkedin"],
            search_term=query,
            location=loc_clean,
            results_wanted=100,         # Fetch up to 100 listings
            hours_old=720,              # Fetch recent jobs (last 30 days) for freshness
            country_indeed='indonesia',  # Focus Indeed searches on Indonesia
            job_type=job_type,
            linkedin_fetch_description=True
        )
        
        results = []
        if not jobs.empty:
            # Replace NaN values with empty string for clean JSON serialization
            jobs = jobs.fillna("")
            
            for _, row in jobs.iterrows():
                # Format salary range if available
                salary = None
                min_amt = row.get("min_amount")
                max_amt = row.get("max_amount")
                currency = row.get("currency", "")
                
                # Format numbers to be clean string
                if min_amt != "" and max_amt != "":
                    try:
                        salary = f"{int(min_amt):,} - {int(max_amt):,} {currency}"
                    except:
                        salary = f"{min_amt} - {max_amt} {currency}"
                elif min_amt != "":
                    try:
                        salary = f">= {int(min_amt):,} {currency}"
                    except:
                        salary = f">= {min_amt} {currency}"

                # Extract description and clean up formatting
                desc = row.get("description", "")
                if desc:
                    # Remove backslash escapes generated during markdown conversion
                    desc = desc.replace("\\-", "-")
                    desc = desc.replace("\\*", "*")
                    desc = desc.replace("\\_", "_")
                    desc = desc.replace("\\+", "+")
                    desc = desc.replace("\\.", ".")
                    desc = desc.replace("\\#", "#")
                    desc = desc.replace("\\!", "!")
                    desc = desc.replace("\\(", "(")
                    desc = desc.replace("\\)", ")")
                    desc = desc.replace("\\[", "[")
                    desc = desc.replace("\\]", "]")
                    
                    # Consolidate 3 or more newlines into just 2 newlines
                    import re
                    desc = re.sub(r'\n{3,}', '\n\n', desc)
                    desc = desc.strip()
                
                # Map site source to a neat string
                source_site = str(row.get("site", "JobSpy")).capitalize()

                results.append({
                    "externalId": str(row.get("id", row.get("job_url", ""))),
                    "title": str(row.get("title", "")),
                    "company": str(row.get("company", "")),
                    "location": str(row.get("location", "")),
                    "jobType": str(row.get("job_type", "")),
                    "description": desc,
                    "requirements": [], # We leave this empty; AI matches directly on description
                    "salaryRange": salary,
                    "applyUrl": str(row.get("job_url", "#")),
                    "source": source_site,
                    "datePosted": str(row.get("date_posted", "")),
                    "isRemote": bool(row.get("is_remote", False)) if row.get("is_remote") != "" else False,
                    "emails": str(row.get("emails", ""))
                })
                
        # Output the JSON to stdout
        print(json.dumps(results, ensure_ascii=False))
        
    except Exception as e:
        print(json.dumps({"error": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
