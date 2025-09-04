const express = require("express");
const app = express();
app.use(express.json());
const PORT = 5000;
const pool = require("./db");
app.use(express.urlencoded({ extended: true }));
const authRoutes = require("./src/routes/authRoutes");

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Server is working",
    timestamp: new Date().toISOString(),
  });
});

//routes
app.use("/api/auth", authRoutes);

//users

app.get("/api/users", async (req, res) => {
  try {
    const users = await getUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch users",
    });
  }
});

async function getUsers() {
  try {
    const result = await pool.query("SELECT * FROM users");
    return result.rows;
  } catch (error) {
    console.error("Error fetching  user data");
  }
}

//jobs
app.get("/api/jobs", async (req, res) => {
  try {
    const jobs = await getJobs();
    res.json(jobs);
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch users",
    });
  }
});

async function getJobs() {
  try {
    const result = await pool.query("SELECT * FROM jobs");
    return result.rows;
  } catch (error) {
    console.error("Error fetching data");
  }
}

// create jobs
// Function to create a new job entry
// controller/createJob.js
async function createJob(jobData) {
  const { title, description, company, salary_range, location, posted_by } =
    jobData;

  try {
    const result = await pool.query(
      `INSERT INTO jobs (
        title,
        description,
        company,
        salary_range,
        location,
        posted_by
      ) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, description, company, salary_range, location, posted_by]
    );

    return result.rows[0];
  } catch (error) {
    console.error("Error creating job:", error);
    throw error;
  }
}

// routes/jobs.js
app.post("/api/createjobs", async (req, res) => {
  try {
    const { title, description, company, location, posted_by, salary_range } =
      req.body;

    const newJob = await createJob({
      title,
      description,
      company,
      location,
      posted_by,
      salary_range,
    });

    res.status(201).json(newJob);
  } catch (error) {
    res.status(500).json({ error: "Failed to create job" });
  }
});

//applications

app.get("/api/applications", async (req, res) => {
  try {
    const applications = await getApplications();
    res.json(applications);
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch users",
    });
  }
});

async function getApplications() {
  try {
    const result = await pool.query("SELECT * FROM applications");
    return result.rows;
  } catch (error) {
    console.error("Error fetching  applications data");
  }
}

// Async function to create application
async function createApplication(applicationData) {
  try {
    const result = await pool.query(
      `INSERT INTO applications (job_id, applicant_id, cover_letter, status)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [
        applicationData.job_id,
        applicationData.applicant_id,
        applicationData.cover_letter,
        applicationData.status || "pending",
      ]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error creating application:", error);
    throw error;
  }
}
//  Route to create application
app.post("/api/createapplication", async (req, res) => {
  try {
    const { job_id, applicant_id, cover_letter, status } = req.body;

    const newApplication = await createApplication({
      job_id,
      applicant_id,
      cover_letter,
      status,
    });

    res.status(201).json(newApplication);
  } catch (error) {
    if (error.message === "You have already applied for this job") {
      return res.status(400).json({ success: false, error: error.message });
    }
    console.error("error creating job application:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to create job application" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});

//node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
