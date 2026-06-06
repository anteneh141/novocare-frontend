import { useState, useEffect } from 'react';
import { Container, Typography, Dialog, DialogTitle, DialogContent, TextField, Button, Box, MenuItem, Alert } from '@mui/material';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import axiosInstance from '../api/axiosInstance';

const validationSchema = Yup.object({
  patientId: Yup.number().required('Select patient'),
  doctorId: Yup.number().required('Select doctor'),
  appointmentTime: Yup.string().required('Required'),
  type: Yup.string().required('Required'),
});

export default function Calendar() {
  const [events, setEvents] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');

  // Mock data
  useEffect(() => {
    // Fetch appointments
    setEvents([
      { id: 1, title: 'Consultation - John Doe', start: '2026-06-03T09:00:00', end: '2026-06-03T09:30:00', color: 'green' },
      { id: 2, title: 'Implants - Jane Smith', start: '2026-06-03T10:00:00', end: '2026-06-03T11:00:00', color: 'purple' },
    ]);
    setPatients([
      { id: 1, name: 'John Doe' },
      { id: 2, name: 'Jane Smith' },
    ]);
    setDoctors([
      { id: 1, name: 'Dr. Dawit' },
    ]);
  }, []);

  const handleDateSelect = (selectInfo) => {
    setSelectedSlot(selectInfo);
    setOpenModal(true);
  };

  const handleSubmit = async (values, { resetForm }) => {
    try {
      // Simulate API call
      const newEvent = {
        id: Date.now(),
        title: `${values.type} - ${patients.find(p => p.id === values.patientId)?.name}`,
        start: values.appointmentTime,
        end: new Date(new Date(values.appointmentTime).getTime() + 30 * 60000),
        color: values.type === 'Consultation' ? 'green' : values.type === 'Implants' ? 'purple' : 'blue',
      };
      setEvents([...events, newEvent]);
      resetForm();
      setOpenModal(false);
    } catch (err) {
      setError('Booking failed');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Appointment Calendar</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        initialView="timeGridWeek"
        editable={true}
        selectable={true}
        selectMirror={true}
        dayMaxEvents={true}
        weekends={true}
        events={events}
        select={handleDateSelect}
        height="auto"
      />

      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Book Appointment</DialogTitle>
        <DialogContent>
          <Formik
            initialValues={{ patientId: '', doctorId: '', appointmentTime: selectedSlot?.startStr || '', type: '' }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, errors, touched, handleChange, handleBlur, setFieldValue }) => (
              <Form>
                <TextField
                  select
                  fullWidth
                  margin="normal"
                  name="patientId"
                  label="Patient"
                  value={values.patientId}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.patientId && !!errors.patientId}
                  helperText={touched.patientId && errors.patientId}
                >
                  {patients.map(p => (
                    <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  fullWidth
                  margin="normal"
                  name="doctorId"
                  label="Doctor"
                  value={values.doctorId}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.doctorId && !!errors.doctorId}
                  helperText={touched.doctorId && errors.doctorId}
                >
                  {doctors.map(d => (
                    <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
                  ))}
                </TextField>
                <TextField
                  fullWidth
                  margin="normal"
                  name="appointmentTime"
                  label="Date & Time"
                  type="datetime-local"
                  value={values.appointmentTime}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  InputLabelProps={{ shrink: true }}
                />
                <TextField
                  select
                  fullWidth
                  margin="normal"
                  name="type"
                  label="Procedure Type"
                  value={values.type}
                  onChange={handleChange}
                  onBlur={handleBlur}
                >
                  <MenuItem value="Consultation">Consultation</MenuItem>
                  <MenuItem value="Cleaning">Cleaning</MenuItem>
                  <MenuItem value="Orthodontics">Orthodontics</MenuItem>
                  <MenuItem value="Implants">Implants</MenuItem>
                  <MenuItem value="Emergency">Emergency</MenuItem>
                </TextField>
                <Box mt={2} display="flex" justifyContent="flex-end" gap={1}>
                  <Button onClick={() => setOpenModal(false)}>Cancel</Button>
                  <Button type="submit" variant="contained">Save</Button>
                </Box>
              </Form>
            )}
          </Formik>
        </DialogContent>
      </Dialog>
    </Container>
  );
}
