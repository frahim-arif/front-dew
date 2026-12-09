
"use client";

import { useMemo, useRef, useState } from "react";
import styles from "./page.module.css";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://backend-dew-c2to.onrender.com/api"
).replace(/\/+$/, "");

const POSITIONS = [
  "Nurse",
  "Ward Boy",
  "OT Technician",
  "ICU Technician",
  "Cleaner",
  "Ward Girl",
  "Office Assistant",
  "Pharmacist",
  "Lab Technician",
  "Others",
];

const BRANCHES = [
  "Dew Care Hospital & Research Centre, Nagaon, Assam",
  "Dew Care Hospital LLP, Burigaon, Kharupetia, Darrang",
  "Dew Care Hospital & Research Centre, Gotlang, Tezpur (Coming Soon)",
];

const newCourse = () => ({
  qualification: "",
  board: "",
  year: "",
});

const newWorkplace = () => ({
  workplace: "",
  designation: "",
  fromDate: "",
  toDate: "",
});

function getExperience(workplaces) {
  let totalMonths = 0;
  const today = new Date();

  workplaces.forEach((work) => {
    if (!work.fromDate) return;

    const start = new Date(`${work.fromDate}T00:00:00`);
    const end = work.toDate
      ? new Date(`${work.toDate}T00:00:00`)
      : today;

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      return;
    }

    let months =
      (end.getFullYear() - start.getFullYear()) * 12 +
      end.getMonth() -
      start.getMonth();

    if (end.getDate() < start.getDate()) {
      months -= 1;
    }

    totalMonths += Math.max(0, months);
  });

  if (!totalMonths) return "";

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  return `${years} Year${years === 1 ? "" : "s"} ${months} Month${
    months === 1 ? "" : "s"
  }`;
}

export default function JobApplicationPage() {
  const formRef = useRef(null);

  const [employmentStatus, setEmploymentStatus] = useState("");
  const [courses, setCourses] = useState([newCourse()]);
  const [workplaces, setWorkplaces] = useState([newWorkplace()]);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({
    type: "",
    message: "",
  });

  const years = useMemo(() => {
    const result = [];

    for (
      let year = new Date().getFullYear() + 1;
      year >= 1950;
      year -= 1
    ) {
      result.push(year);
    }

    return result;
  }, []);

  const experience = useMemo(
    () => getExperience(workplaces),
    [workplaces]
  );

  function updateCourse(index, key, value) {
    setCourses((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      )
    );
  }

  function updateWorkplace(index, key, value) {
    setWorkplaces((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      )
    );
  }

  function resetForm() {
    setEmploymentStatus("");
    setCourses([newCourse()]);
    setWorkplaces([newWorkplace()]);
    setNotice({
      type: "",
      message: "",
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setNotice({
      type: "",
      message: "",
    });

    const form = formRef.current;

    if (!form || !form.reportValidity()) {
      return;
    }

    // Validate workplace dates.
    if (employmentStatus === "Experienced") {
      for (const [index, work] of workplaces.entries()) {
        if (
          work.fromDate &&
          work.toDate &&
          work.toDate < work.fromDate
        ) {
          setNotice({
            type: "error",
            message: `Workplace ${
              index + 1
            }: To Date cannot be earlier than From Date.`,
          });

          return;
        }
      }
    }

    setSubmitting(true);

    try {
      const formData = new FormData(form);

      // Prepare professional qualifications.
      const professionalQualifications = courses
        .map((item) => ({
          qualification: item.qualification.trim(),
          boardUniversityCollegeInstitute: item.board.trim(),
          yearOfPassing: item.year,
        }))
        .filter(
          (item) =>
            item.qualification ||
            item.boardUniversityCollegeInstitute ||
            item.yearOfPassing
        );

      // Prepare workplace details.
      const workPlaces =
        employmentStatus === "Experienced"
          ? workplaces
              .map((item) => ({
                workplace: item.workplace.trim(),
                designation: item.designation.trim(),
                fromDate: item.fromDate,
                toDate: item.toDate,
              }))
              .filter(
                (item) =>
                  item.workplace ||
                  item.designation ||
                  item.fromDate ||
                  item.toDate
              )
          : [];

      // Final JSON payload for MongoDB backend.
      const payload = {
        applyFor: formData.get("applyFor"),
        applyBranch: formData.get("applyBranch"),

        applicantName: String(
          formData.get("applicantName") || ""
        ).trim(),

        mobileNumber: String(
          formData.get("mobileNumber") || ""
        ).trim(),

        emailAddress: String(
          formData.get("emailAddress") || ""
        ).trim(),

        address: String(
          formData.get("address") || ""
        ).trim(),

        highestQualification: String(
          formData.get("highestQualification") || ""
        ).trim(),

        boardUniversity: String(
          formData.get("boardUniversity") || ""
        ).trim(),

        highestPassing: formData.get("highestPassing"),

        professionalQualifications,

        employmentStatus,

        experience:
          employmentStatus === "Experienced"
            ? experience
            : "",

        workPlaces,
      };

      // Submit application to Dew Care backend.
      const response = await fetch(
        `${API_URL}/job-applications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      let result = {};

      try {
        result = await response.json();
      } catch {
        throw new Error(
          "Invalid response received from server. Please try again."
        );
      }

      if (!response.ok || result.success !== true) {
        throw new Error(
          result.message ||
            result.error ||
            "Application submission failed. Please try again."
        );
      }

      const applicationId =
        result.application?.applicationId ||
        result.data?.applicationId ||
        result.applicationId ||
        "";

      // Reset form after successful database save.
      form.reset();

      setEmploymentStatus("");
      setCourses([newCourse()]);
      setWorkplaces([newWorkplace()]);

      setNotice({
        type: "success",
        message: applicationId
          ? `Your application has been submitted successfully. Your Application ID is ${applicationId}. Please keep this ID for future reference.`
          : "Your application has been submitted successfully. Thank you for applying to Dew Care Hospital.",
      });

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      console.error("Job Application Submission Error:", error);

      setNotice({
        type: "error",
        message:
          error.message ||
          "Submission failed. Please check your internet connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <header
          className={styles.brand}
          aria-label="Dew Care Hospital"
        >
          <img
            className={styles.logo}
            src="/dew-care-logo.jpg"
            alt="Dew Care Hospital logo"
          />

          <div className={styles.brandName}>
            Dew Care Hospital
          </div>

          <div className={styles.brandSub}>
            Hospital &amp; Research Centre
          </div>
        </header>

        <section className={styles.card}>
          <div className={styles.hero}>
            <div className={styles.eyebrow}>
              Career Opportunity
            </div>

            <h1>
              Dew Care Hospital Online Job Application Form
            </h1>

            <p className={styles.intro}>
              Please complete the form below to submit your job
              application. Make sure the information you provide
              is accurate.
            </p>

            <div className={styles.requiredNote}>
              <span>*</span> Indicates required question
            </div>
          </div>

          <form
            ref={formRef}
            className={styles.form}
            onSubmit={handleSubmit}
            onReset={resetForm}
          >
            <h2 className={styles.sectionTitle}>
              Application Details
            </h2>

            <div className={styles.field}>
              <label htmlFor="applyFor">
                Applied For <span className={styles.req}>*</span>
              </label>

              <select
                id="applyFor"
                name="applyFor"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Select the position applied for
                </option>

                {POSITIONS.map((position) => (
                  <option key={position} value={position}>
                    {position}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="applyBranch">
                Applied Which Hospital Branch{" "}
                <span className={styles.req}>*</span>
              </label>

              <select
                id="applyBranch"
                name="applyBranch"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Select the hospital branch applied to
                </option>

                {BRANCHES.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>

            <h2 className={styles.sectionTitle}>
              Applicant Information
            </h2>

            <div className={styles.field}>
              <label htmlFor="applicantName">
                Name of Applicant{" "}
                <span className={styles.req}>*</span>
              </label>

              <input
                id="applicantName"
                name="applicantName"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                required
              />
            </div>

            <div className={styles.grid}>
              <div className={styles.field}>
                <label htmlFor="mobileNumber">
                  Mobile Number{" "}
                  <span className={styles.req}>*</span>
                </label>

                <input
                  id="mobileNumber"
                  name="mobileNumber"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  placeholder="Enter 10-digit mobile number"
                  autoComplete="tel"
                  required
                />

                <div className={styles.hint}>
                  Enter a 10-digit mobile number without spaces
                  or country code.
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="emailAddress">
                  Email Address{" "}
                  <span className={styles.optional}>
                    (Optional)
                  </span>
                </label>

                <input
                  id="emailAddress"
                  name="emailAddress"
                  type="email"
                  placeholder="example@email.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="address">
                Address <span className={styles.req}>*</span>
              </label>

              <textarea
                id="address"
                name="address"
                rows={3}
                placeholder="Enter your full address"
                autoComplete="street-address"
                required
              />
            </div>

            <h2 className={styles.sectionTitle}>
              Educational Qualification
            </h2>

            <div className={styles.field}>
              <label htmlFor="highestQualification">
                Highest Qualification{" "}
                <span className={styles.req}>*</span>
              </label>

              <input
                id="highestQualification"
                name="highestQualification"
                type="text"
                placeholder="e.g. HS, Graduate, Postgraduate"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="boardUniversity">
                Board / University / Institute Name{" "}
                <span className={styles.req}>*</span>
              </label>

              <input
                id="boardUniversity"
                name="boardUniversity"
                type="text"
                placeholder="Enter Board, University or Institute name"
                autoComplete="organization"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="highestPassing">
                Year of Passing{" "}
                <span className={styles.req}>*</span>
              </label>

              <select
                id="highestPassing"
                name="highestPassing"
                defaultValue=""
                required
              >
                <option value="">Select year</option>

                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <div className={styles.hint}>
                Select your year of passing (1950 onwards).
              </div>
            </div>

            <h2 className={styles.sectionTitle}>
              Professional Qualification
            </h2>

            <div>
              {courses.map((course, index) => (
                <div
                  className={styles.repeatGroup}
                  key={`course-${index}`}
                >
                  <div className={styles.field}>
                    <label
                      htmlFor={`professionalQualification${index}`}
                    >
                      Professional Course Qualification{" "}
                      {index === 0 && (
                        <span className={styles.req}>*</span>
                      )}
                    </label>

                    <input
                      id={`professionalQualification${index}`}
                      name="professionalQualification[]"
                      value={course.qualification}
                      onChange={(e) =>
                        updateCourse(
                          index,
                          "qualification",
                          e.target.value
                        )
                      }
                      type="text"
                      placeholder="Enter your professional course qualification"
                      required={index === 0}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor={`professionalBoard${index}`}>
                      Board / University / College / Institute Name{" "}
                      {index === 0 && (
                        <span className={styles.req}>*</span>
                      )}
                    </label>

                    <input
                      id={`professionalBoard${index}`}
                      name="professionalBoard[]"
                      value={course.board}
                      onChange={(e) =>
                        updateCourse(
                          index,
                          "board",
                          e.target.value
                        )
                      }
                      type="text"
                      placeholder="Enter Board, University, College or Institute name"
                      required={index === 0}
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor={`professionalPassing${index}`}>
                      Year of Passing{" "}
                      {index === 0 && (
                        <span className={styles.req}>*</span>
                      )}
                    </label>

                    <select
                      id={`professionalPassing${index}`}
                      name="professionalPassing[]"
                      value={course.year}
                      onChange={(e) =>
                        updateCourse(
                          index,
                          "year",
                          e.target.value
                        )
                      }
                      required={index === 0}
                    >
                      <option value="">Select year</option>

                      {years.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>

                  {index > 0 && (
                    <button
                      className={styles.removeButton}
                      type="button"
                      onClick={() =>
                        setCourses((current) =>
                          current.filter((_, i) => i !== index)
                        )
                      }
                    >
                      Remove this course
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              className={styles.addButton}
              type="button"
              onClick={() =>
                setCourses((current) => [
                  ...current,
                  newCourse(),
                ])
              }
            >
              + Add More Professional Course
            </button>

            <h2 className={styles.sectionTitle}>
              Work Experience
            </h2>

            <div className={styles.field}>
              <label htmlFor="employmentStatus">
                Employment Status{" "}
                <span className={styles.req}>*</span>
              </label>

              <select
                id="employmentStatus"
                name="employmentStatus"
                value={employmentStatus}
                onChange={(e) =>
                  setEmploymentStatus(e.target.value)
                }
                required
              >
                <option value="">Select employment status</option>
                <option value="Fresher">Fresher</option>
                <option value="Experienced">Experienced</option>
              </select>
            </div>

            {employmentStatus === "Experienced" && (
              <>
                <div className={styles.field}>
                  <label htmlFor="experience">
                    Total Work Experience (Automatically Calculated)
                  </label>

                  <input
                    id="experience"
                    name="experience"
                    type="text"
                    value={experience}
                    placeholder="Calculated from workplace dates"
                    readOnly
                  />

                  <div className={styles.hint}>
                    Automatically calculated from the From Date
                    and To Date entered below. Leave To Date blank
                    for a current job.
                  </div>
                </div>

                <h2 className={styles.sectionTitle}>
                  Previous / Current Work Place
                </h2>

                <p className={styles.hintBlock}>
                  Please provide your workplace details if you
                  are an experienced applicant.
                </p>

                {workplaces.map((work, index) => (
                  <div
                    className={styles.repeatGroup}
                    key={`work-${index}`}
                  >
                    <div className={styles.field}>
                      <label htmlFor={`workPlace${index}`}>
                        Work Place{" "}
                        <span className={styles.req}>*</span>
                      </label>

                      <input
                        id={`workPlace${index}`}
                        name="workPlace[]"
                        value={work.workplace}
                        onChange={(e) =>
                          updateWorkplace(
                            index,
                            "workplace",
                            e.target.value
                          )
                        }
                        type="text"
                        placeholder="Enter hospital / company / organization name"
                        required={index === 0}
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor={`designation${index}`}>
                        Designation{" "}
                        <span className={styles.req}>*</span>
                      </label>

                      <input
                        id={`designation${index}`}
                        name="designation[]"
                        value={work.designation}
                        onChange={(e) =>
                          updateWorkplace(
                            index,
                            "designation",
                            e.target.value
                          )
                        }
                        type="text"
                        placeholder="e.g. Staff Nurse, Lab Technician, Accountant"
                        required={index === 0}
                      />
                    </div>

                    <div className={styles.grid}>
                      <div className={styles.field}>
                        <label htmlFor={`workFromDate${index}`}>
                          From Date{" "}
                          <span className={styles.req}>*</span>
                        </label>

                        <input
                          id={`workFromDate${index}`}
                          name="workFromDate[]"
                          value={work.fromDate}
                          max={work.toDate || undefined}
                          onChange={(e) =>
                            updateWorkplace(
                              index,
                              "fromDate",
                              e.target.value
                            )
                          }
                          type="date"
                          required={index === 0}
                        />
                      </div>

                      <div className={styles.field}>
                        <label htmlFor={`workToDate${index}`}>
                          To Date
                        </label>

                        <input
                          id={`workToDate${index}`}
                          name="workToDate[]"
                          value={work.toDate}
                          min={work.fromDate || undefined}
                          onChange={(e) =>
                            updateWorkplace(
                              index,
                              "toDate",
                              e.target.value
                            )
                          }
                          type="date"
                        />

                        <div className={styles.hint}>
                          Leave blank if you currently work here.
                        </div>
                      </div>
                    </div>

                    {index > 0 && (
                      <button
                        className={styles.removeButton}
                        type="button"
                        onClick={() =>
                          setWorkplaces((current) =>
                            current.filter((_, i) => i !== index)
                          )
                        }
                      >
                        Remove this workplace
                      </button>
                    )}
                  </div>
                ))}

                <button
                  className={styles.addButton}
                  type="button"
                  onClick={() =>
                    setWorkplaces((current) => [
                      ...current,
                      newWorkplace(),
                    ])
                  }
                >
                  + Add Work Place
                </button>
              </>
            )}

            <div className={styles.actions}>
              <button type="submit" disabled={submitting}>
                {submitting
                  ? "Submitting..."
                  : "Submit Application"}
              </button>

              <button
                className={styles.resetButton}
                type="reset"
                disabled={submitting}
              >
                Clear Form
              </button>
            </div>

            <p className={styles.privacy}>
              Your application details will be sent to the
              hospital recruitment system.
            </p>

            {notice.message && (
              <div
                className={`${styles.notice} ${
                  notice.type === "error"
                    ? styles.error
                    : styles.success
                }`}
                role="status"
                aria-live="polite"
              >
                {notice.message}
              </div>
            )}
          </form>
        </section>

        <footer className={styles.footer}>
          © {new Date().getFullYear()} Dew Care Hospital &amp;
          Research Centre
        </footer>
      </div>
    </main>
  );
}
