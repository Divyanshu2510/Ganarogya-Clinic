
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./PatientDashboard.css";

function PatientDashboard() {

  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);

  const [doctorId, setDoctorId] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [problem, setProblem] = useState("");
  const [treatmentType, setTreatmentType] = useState("");

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Get today's date in YYYY-MM-DD format
  const today = new Date();
  const minimumDate =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");


  // ----------------------------------
  // 1. GET DOCTORS
  // ----------------------------------

  useEffect(() => {

    const getDoctors = async () => {

      try {

        const response = await api.get("/api/appointments/doctors");

        setDoctors(response.data.doctors);

      } catch (err) {

        if (err.response?.status === 401) {
          setError("Your login session has expired. Please login again.");
        } else {
          setError(
            err.response?.data?.msg ||
            err.response?.data?.message ||
            "Unable to load doctors."
          );
        }

      } finally {

        setLoadingDoctors(false);

      }

    };

    getDoctors();

  }, []);


  // ----------------------------------
  // 2. GET AVAILABLE TIME SLOTS
  // ----------------------------------

  useEffect(() => {

    if (!doctorId || !appointmentDate) {
      setSlots([]);
      setAppointmentTime("");
      return;
    }

    const getSlots = async () => {

      setLoadingSlots(true);
      setSlots([]);
      setAppointmentTime("");
      setError("");

      try {

        const response = await api.get(
          "/api/appointments/slots",
          {
            params: {
              doctor_id: doctorId,
              date: appointmentDate
            }
          }
        );

        setSlots(response.data.available_slots);

      } catch (err) {

        setError(
          err.response?.data?.message ||
          err.response?.data?.msg ||
          "Unable to load available slots."
        );

      } finally {

        setLoadingSlots(false);

      }

    };

    getSlots();

  }, [doctorId, appointmentDate]);


  // ----------------------------------
  // 3. BOOK APPOINTMENT
  // ----------------------------------

  const handleBooking = async (e) => {

    e.preventDefault();

    setMessage("");
    setError("");

    if (!doctorId || !appointmentDate ||
        !appointmentTime || !problem.trim()) {

      setError("Please fill all required fields.");
      return;

    }

    setBooking(true);

    try {

      const response = await api.post(
        "/api/appointments/book",
        {
          doctor_id: doctorId,
          appointment_date: appointmentDate,
          appointment_time: appointmentTime,
          problem: problem,
          treatment_type: treatmentType
        }
      );

      setMessage(
        response.data.message +
        " Appointment ID: " +
        response.data.appointment_id
        );

      // Remove the booked slot from the screen
      setSlots((previousSlots) =>
        previousSlots.filter(
          (slot) => slot !== appointmentTime
        )
      );

      setAppointmentTime("");
      setProblem("");
      setTreatmentType("");

    } catch (err) {

      setError(
        err.response?.data?.message ||
        err.response?.data?.msg ||
        "Appointment booking failed."
      );

    } finally {

      setBooking(false);

    }

  };


  // ----------------------------------
  // 4. LOGOUT
  // ----------------------------------

  const handleLogout = () => {

    localStorage.removeItem("access_token");
    navigate("/patient/login");

  };


  return (

    <div className="patient-dashboard">

      {/* HEADER */}

      <header className="dashboard-header">

        <div className="clinic-brand">
          <div className="brand-icon">G</div>

          <div>
            <h2>Ganarogya</h2>
            <p>Sports Injury & Physiotherapy</p>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>

      </header>


      {/* MAIN CONTENT */}

      <main className="dashboard-content">

        <section className="welcome-section">

          <div>
            <span className="welcome-tag">PATIENT PORTAL</span>

            <h1>Book Your Appointment</h1>

            <p>
              Choose your doctor, select a suitable time,
              and take the next step towards recovery.
            </p>
          </div>

          <div className="welcome-icon">
            +
          </div>

        </section>


        {/* BOOKING FORM */}

        <section className="booking-card">

          <div className="booking-heading">

            <div>
              <h2>Appointment Details</h2>
              <p>Fill in your details to book a session.</p>
            </div>

            <span className="duration-label">
              30 Minutes / Session
            </span>

          </div>


          <form onSubmit={handleBooking}>

            {/* SELECT DOCTOR */}

            <div className="form-group">

              <label>Select Doctor *</label>

              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >

                <option value="">Choose a doctor</option>

                {doctors.map((doctor) => (

                  <option
                    key={doctor.id}
                    value={doctor.id}
                  >
                    {doctor.full_name} - {doctor.specialization}
                  </option>

                ))}

              </select>

              {loadingDoctors && (
                <small>Loading doctors...</small>
              )}

              {!loadingDoctors && doctors.length === 0 && (
                <small>No active doctors are available.</small>
              )}

            </div>


            {/* DOCTOR INFORMATION */}

            {doctorId && (

              <div className="doctor-selected">

                <span>Selected Doctor</span>

                <h3>
                  {doctors.find(
                    (doctor) => String(doctor.id) === String(doctorId)
                  )?.full_name}
                </h3>

                <p>
                  {doctors.find(
                    (doctor) => String(doctor.id) === String(doctorId)
                  )?.specialization}
                </p>

              </div>

            )}


            {/* SELECT DATE */}

            <div className="form-group">

              <label>Select Appointment Date *</label>

              <input
                type="date"
                min={minimumDate}
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                required
              />

            </div>


            {/* AVAILABLE TIME SLOTS */}

            <div className="form-group">

              <label>Select Available Time *</label>

              {!doctorId || !appointmentDate ? (

                <p className="helper-text">
                  First select a doctor and appointment date.
                </p>

              ) : loadingSlots ? (

                <p className="helper-text">
                  Loading available time slots...
                </p>

              ) : slots.length === 0 ? (

                <p className="no-slots">
                  No available slots for this date.
                </p>

              ) : (

                <div className="time-slots">

                  {slots.map((slot) => (

                    <button
                      type="button"
                      key={slot}
                      className={
                        appointmentTime === slot
                          ? "time-slot selected"
                          : "time-slot"
                      }
                      onClick={() => setAppointmentTime(slot)}
                    >
                      {slot}
                    </button>

                  ))}

                </div>

              )}

            </div>


            {/* INJURY / PROBLEM */}

            <div className="form-group">

              <label>Describe Your Injury or Problem *</label>

              <textarea
                rows="4"
                placeholder="Example: Knee pain while running..."
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                required
              />

            </div>


            {/* TREATMENT TYPE */}

            <div className="form-group">

              <label>Treatment Type (Optional)</label>

              <select
                value={treatmentType}
                onChange={(e) => setTreatmentType(e.target.value)}
              >

                <option value="">Select treatment type</option>
                <option value="Sports Injury Treatment">
                  Sports Injury Treatment
                </option>
                <option value="Physiotherapy">
                  Physiotherapy
                </option>
                <option value="Pain Management">
                  Pain Management
                </option>
                <option value="Rehabilitation">
                  Rehabilitation
                </option>
                <option value="Other">Other</option>

              </select>

            </div>


            {/* MESSAGES */}

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {message && (
              <div className="success-message">
                {message}
                <p>Your appointment is confirmed. Thank you for booking with Ganarogya Clinic!</p>
              </div>
            )}


            {/* BOOK BUTTON */}

            <button
              type="submit"
              className="book-button"
              disabled={
                booking ||
                loadingDoctors ||
                loadingSlots ||
                !slots.includes(appointmentTime)
              }
            >

              {booking
                ? "Booking..."
                : "Book Appointment"}

            </button>

            <p className="payment-note">
              Your appointment will remain pending until payment is completed and verified.
            </p>

          </form>

        </section>

      </main>

    </div>

  );

}

export default PatientDashboard;


