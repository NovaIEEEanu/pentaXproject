import React, { useState } from 'react';

export default function EventFilterBar({ onFilterChange }){
	const [q, setQ] = useState('');
	const [category, setCategory] = useState('all');
	const [date, setDate] = useState('');

	function submit(e){
		e && e.preventDefault();
		onFilterChange && onFilterChange({ search: q.trim(), category: category === 'all' ? '' : category, date });
	}

	function changeCategory(e) {
		const selected = e.target.value;
		setCategory(selected);
		onFilterChange && onFilterChange({ search: q.trim(), category: selected === 'all' ? '' : selected, date });
	}

	return (
		<form className="row g-2 align-items-center mb-4" onSubmit={submit}>
			<div className="col-sm-6 col-md-5">
				<input className="form-control" placeholder="Search events..." value={q} onChange={e=>setQ(e.target.value)} />
			</div>
			<div className="col-sm-4 col-md-3">
				<select className="form-select" value={category} onChange={changeCategory}>
					<option value="all">All categories</option>
					<option value="academic">Academic</option>
					<option value="social">Social</option>
					<option value="sports">Sports</option>
					<option value="career">Career</option>
					<option value="other">Other</option>
				</select>
			</div>
			<div className="col-sm-6 col-md-3">
				<input type="date" className="form-control" value={date} onChange={e=>setDate(e.target.value)} />
			</div>
			<div className="col-sm-6 col-md-1 text-end">
				<button className="btn btn-primary" onClick={submit}>Filter</button>
			</div>
		</form>
	)
}
