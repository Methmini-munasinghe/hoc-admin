import { useEffect } from 'react';

const Toast = ({ toast, onClose, duration = 3000 }) => {
	useEffect(() => {
		if (!toast) return undefined;
		const timer = setTimeout(() => {
			onClose?.();
		}, toast.duration || duration);
		return () => clearTimeout(timer);
	}, [toast, onClose, duration]);

	if (!toast) return null;

	const isSuccess = toast.type === 'success';

	return (
		<div className="fixed top-6 right-6 z-50">
			<div
				className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${
					isSuccess
						? 'bg-emerald-50 border-emerald-200 text-emerald-700'
						: 'bg-red-50 border-red-200 text-red-700'
				}`}
			>
				<div className="font-semibold">{isSuccess ? 'Success' : 'Error'}</div>
				<div className="flex-1">{toast.text}</div>
				<button
					type="button"
					onClick={onClose}
					className="text-xs font-semibold text-gray-500 hover:text-gray-700"
				>
					Close
				</button>
			</div>
		</div>
	);
};

export default Toast;
