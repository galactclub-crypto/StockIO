// Copyright (c) 2025, mohamed amine souid and contributors
// For license information, please see license.txt

frappe.ui.form.on("Product", {
	refresh(frm) {
		// Set initial filters based on current category
		if (frm.doc.category) {
			set_category_filters(frm, frm.doc.category);
		}
	},
	
	category(frm) {
		// Clear sub_category when category changes
		frm.set_value('sub_category', '');
		
		// Set new filters based on selected category
		if (frm.doc.category) {
			set_category_filters(frm, frm.doc.category);
		}
	}
});

function set_category_filters(frm, category) {
	let sub_category_options = [];
	
	if (category === 'PR') {
		sub_category_options = [
			'Smartphone',
			'Laptop',
			'Desktop PC',
			'Tablet',
			'Monitor',
			'All-in-One PC',
			'Smartwatch',
			'Gaming Console',
			'Other'
		];
	} else if (category === 'PE') {
		sub_category_options = [
			'Screen / Display',
			'Touch Panel / Digitizer',
			'Battery',
			'Charging Port',
			'Motherboard / Logic Board',
			'RAM',
			'SSD / HDD',
			'CPU / GPU',
			'Power Supply',
			'Keyboard',
			'Touchpad',
			'Fan / Cooler',
			'Thermal Paste / Adhesive',
			'Camera Module',
			'Speaker / Earpiece',
			'Microphone',
			'Button (Power / Volume / Home)',
			'Flex Cable / Connector',
			'SIM Tray',
			'Frame / Housing / Chassis',
			'Back Cover / Glass',
			'Wi-Fi / Network Card',
			'Screen Hinge',
			'Display Cable (LVDS / eDP)',
			'CMOS Battery',
			'Other Part',
			'Other'
		];
	} else if (category === 'ACR') {
		sub_category_options = [
			'Charger / Power Adapter',
			'USB / Type-C Cable',
			'Screen Protector',
			'Phone Case / Cover',
			'Laptop Bag / Sleeve',
			'Mouse',
			'Keyboard',
			'Headphones / Earphones',
			'Bluetooth Speaker',
			'Webcam',
			'Power Bank',
			'Cooling Pad / Laptop Stand',
			'Memory Card / USB Drive',
			'Docking Station / Hub',
			'External Hard Drive / SSD',
			'Car Charger / Mount',
			'Cleaning Kit',
			'Stylus / Pen',
			'Smartwatch Band',
			'External DVD / Blu-ray Drive',
			'Monitor Arm / Stand',
			'Other Accessory',
			'Other'
		];
	}
	
	// Set field options dynamically
	frm.set_df_property('sub_category', 'options', sub_category_options.join('\n'));
	
	// Refresh the fields to show new options
	frm.refresh_field('sub_category');
}
