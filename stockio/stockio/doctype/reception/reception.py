# Copyright (c) 2025, mohamed amine souid and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document


class Reception(Document):
	def before_save(self):
		if not self.client:
			self.client = "Passager"
		if not self.assigned_to:
			self.assigned_to = frappe.session.user

@frappe.whitelist()
def create_technical_sheet(reception_name):
	"""Create Technical Sheet from Reception"""
	reception = frappe.get_doc("Reception", reception_name)
	
	# Check if already created
	if reception.technical_sheet_created:
		frappe.throw("Technical Sheet already created for this reception")
	
	# Create new Technical Sheet
	tech_sheet = frappe.new_doc("Technical Sheet")
	tech_sheet.reception = reception_name
	tech_sheet.client = reception.client
	tech_sheet.phone = reception.phone
	tech_sheet.client_product = reception.client_product
	tech_sheet.brand = reception.brand
	tech_sheet.product_serial_no = reception.product_serial_no
	tech_sheet.reported_issue = reception.reported_issue
	tech_sheet.assigned_to = reception.assigned_to
	tech_sheet.acceptance_date = reception.acceptance_date
	
	tech_sheet.insert()
	
	# Update reception
	reception.technical_sheet_created = 1
	reception.technical_sheet = tech_sheet.name
	reception.save()
	
	return tech_sheet.name


@frappe.whitelist()
def create_invoice_from_reception(reception_name):
	"""Create Invoice directly from Reception (for product sales without repair)"""
	reception = frappe.get_doc("Reception", reception_name)
	
	# Check if already created
	if reception.invoice_created:
		frappe.throw("Invoice already created for this reception")
	
	# Create new Invoice
	invoice = frappe.new_doc("Invoice")
	invoice.reception = reception_name
	invoice.client = reception.client
	invoice.phone = reception.phone
	
	# No items - user will add them manually for product sales
	invoice.insert()
	
	# Update reception
	reception.invoice_created = 1
	reception.invoice = invoice.name
	reception.save()
	
	return invoice.name
