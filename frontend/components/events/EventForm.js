import React, { useState } from 'react';

export default function EventForm({ initialData = {}, onSubmit }){
  const [form, setForm] = useState({
    title: initialData.title || '',
    description: initialData.description || '',
    date: initialData.date ? initialData.date.slice(0,16) : '',
    location: initialData.location || '',
    capacity: initialData.capacity || 50,
    category: initialData.category || 'other'
  });
  const [errors, setErrors] = useState({});

  function handleChange(e){
    const { name, value } = e.target;
    setForm(prev=>({ ...prev, [name]: value }));
  }

  function validate(){
    const err = {};
    if (!form.title) err.title = 'Title is required';
    if (!form.description) err.description = 'Description is required';
    if (!form.date) err.date = 'Date and time required';
    if (!form.location) err.location = 'Location required';
    if (!form.capacity || Number(form.capacity) < 1) err.capacity = 'Capacity must be >= 1';
    setErrors(err);
    return Object.keys(err).length === 0;
  }

  function submit(e){
    e.preventDefault();
    if (!validate()) return;
    const payload = { ...form, date: new Date(form.date).toISOString(), capacity: Number(form.capacity) };
    onSubmit && onSubmit(payload);
  }

  return (
    <form onSubmit={submit} className="row g-3">
      <div className="col-12">
        <label className="form-label">Title</label>
        <input name="title" value={form.title} onChange={handleChange} className="form-control" />
        {errors.title && <div className="text-danger small">{errors.title}</div>}
      </div>
      <div className="col-12">
        <label className="form-label">Description</label>
        <textarea name="description" value={form.description} onChange={handleChange} className="form-control" rows={4}></textarea>
        {errors.description && <div className="text-danger small">{errors.description}</div>}
      </div>
      <div className="col-md-6">
        <label className="form-label">Date & Time</label>
        <input type="datetime-local" name="date" value={form.date} onChange={handleChange} className="form-control" />
        {errors.date && <div className="text-danger small">{errors.date}</div>}
      </div>
      <div className="col-md-6">
        <label className="form-label">Location</label>
        <input name="location" value={form.location} onChange={handleChange} className="form-control" />
        {errors.location && <div className="text-danger small">{errors.location}</div>}
      </div>
      <div className="col-md-4">
        <label className="form-label">Capacity</label>
        <input type="number" name="capacity" value={form.capacity} onChange={handleChange} className="form-control" />
        {errors.capacity && <div className="text-danger small">{errors.capacity}</div>}
      </div>
      <div className="col-md-8">
        <label className="form-label">Category</label>
        <select name="category" value={form.category} onChange={handleChange} className="form-select">
          <option value="academic">Academic</option>
          <option value="social">Social</option>
          <option value="sports">Sports</option>
          <option value="career">Career</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div className="col-12 text-end">
        <button className="btn btn-primary">Save Event</button>
      </div>
    </form>
  )
}
