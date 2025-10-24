// Copyright (c) 2025, mohamed amine souid and contributors
// For license information, please see license.txt

frappe.ui.form.on("Parts Needed", {
	product: function(frm, cdt, cdn) {
		let row = locals[cdt][cdn];
		if (row.product) {
			// Fetch selling price from product
			frappe.db.get_value('Product', row.product, 'selling_price', (r) => {
				if (r && r.selling_price) {
					frappe.model.set_value(cdt, cdn, 'pu_ttc', r.selling_price);
				}
			});
		}
	},

	pu_ttc: function(frm, cdt, cdn) {
		calculate_pu_ht(cdt, cdn);
		trigger_parent_calculation(frm);
	},

	tva: function(frm, cdt, cdn) {
		calculate_pu_ht(cdt, cdn);
		trigger_parent_calculation(frm);
	},

	qte: function(frm, cdt, cdn) {
		trigger_parent_calculation(frm);
	},

	remise: function(frm, cdt, cdn) {
		trigger_parent_calculation(frm);
	}
});

function calculate_pu_ht(cdt, cdn) {
	let row = locals[cdt][cdn];

	if (row.pu_ttc && row.tva !== undefined && row.tva !== null && row.tva !== "") {
		// PU HT = PU TTC / (1 + TVA/100)
		let tva_rate = parseFloat(row.tva) / 100;
		let pu_ht = row.pu_ttc / (1 + tva_rate);

		// Round to 5 decimal places for precision
		pu_ht = Math.round(pu_ht * 100000) / 100000;

		frappe.model.set_value(cdt, cdn, 'pu_ht', pu_ht);
	}
}

function trigger_parent_calculation(frm) {
	// Trigger parent form calculation if it exists
	if (frm && frm.doc.doctype === "Technical Sheet") {
		// Small delay to ensure the value is set before calculation
		setTimeout(() => {
			if (frm.script_manager && frm.script_manager.trigger) {
				frm.script_manager.trigger("calculate_totals");
			}
		}, 100);
	}
}
