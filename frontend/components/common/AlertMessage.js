import React, { useEffect, useState } from 'react';

export default function AlertMessage({ type='success', message='' }){
	const [show, setShow] = useState(true);
	useEffect(() => setShow(true), [message, type]);
	if (!show) return null;
	return (
		<div className={`alert alert-${type} alert-dismissible fade show`} role="alert" aria-live="polite">
			{message}
			<button type="button" className="btn-close" aria-label="Close" onClick={()=>setShow(false)}></button>
		</div>
	)
}
