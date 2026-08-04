import React from "react";

interface SwitchToggleProps {
	label: string;
	name: string;
	value: boolean; // true = active, false = inactive
	onChange: (checked: boolean) => void; // pass boolean directly
	labelCol?: number;
	inputCol?: number;
}

const SwitchToggle: React.FC<SwitchToggleProps> = ({
	label,
	name,
	value,
	onChange,
	labelCol = 6,
	inputCol = 6,
}) => {
	return (
		<div className='form-group row mb-3 align-items-center'>
			<label className={`col-md-${labelCol} col-form-label`}>{label}</label>
			<div className={`col-md-${inputCol}`}>
				<label className='aiz-switch aiz-switch-success mb-0'>
					<input
						type='checkbox'
						name={name}
						checked={value}
						onChange={(e) => onChange(e.target.checked)}
					/>
					<span></span>
				</label>
			</div>
		</div>
	);
};

export default SwitchToggle;
