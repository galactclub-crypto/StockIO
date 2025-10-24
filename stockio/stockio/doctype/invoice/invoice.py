# Copyright (c) 2025, mohamed amine souid and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document
from frappe.utils import flt


class Invoice(Document):
	def validate(self):
		self.calculate_parts_pu_ht()
		self.calculate_services_price_ht()
		self.calculate_totals()
		self.set_total_in_letters()
	
	def calculate_parts_pu_ht(self):
		"""Calculate PU HT for each part based on PU TTC and TVA"""
		for part in self.invoice_items_parts:
			if part.pu_ttc:
				if part.tva:
					tva_rate = flt(part.tva) / 100
					part.pu_ht = flt(part.pu_ttc) / (1 + tva_rate)
				else:
					# No TVA - TTC = HT
					part.pu_ht = flt(part.pu_ttc)
	
	def calculate_services_price_ht(self):
		"""Calculate Price HT for each service based on Price TTC and TVA"""
		for service in self.invoice_items_services:
			if service.price:
				if service.tva:
					tva_rate = flt(service.tva) / 100
					service.price_ht = flt(service.price) / (1 + tva_rate)
				else:
					# No TVA - TTC = HT
					service.price_ht = flt(service.price)
	
	def calculate_totals(self):
		"""Calculate all totals: Total HT, Total TVA, Remise Total, Net à Payer"""
		total_ht = 0
		total_tva = 0
		total_ttc = 0
		remise_total_amount = 0
		
		# Calculate from Parts
		for part in self.invoice_items_parts:
			if part.pu_ttc and part.qte:
				# Line total TTC before discount = PU TTC * Quantity
				line_ttc_before_discount = flt(part.pu_ttc) * flt(part.qte)
				
				# Apply item-level discount on TTC
				line_discount_ttc = 0
				if part.remise and flt(part.remise) > 0:
					line_discount_ttc = line_ttc_before_discount * (flt(part.remise) / 100)
				
				# Line TTC after discount
				line_ttc = line_ttc_before_discount - line_discount_ttc
				total_ttc += line_ttc
				
				# Extract HT from TTC (don't round line items)
				if part.tva:
					tva_rate = flt(part.tva) / 100
					line_ht = line_ttc / (1 + tva_rate)
					total_ht += line_ht
					
					# Discount in HT terms
					if line_discount_ttc > 0:
						discount_ht = line_discount_ttc / (1 + tva_rate)
						remise_total_amount += discount_ht
				else:
					# No TVA - TTC = HT
					total_ht += line_ttc
					if line_discount_ttc > 0:
						remise_total_amount += line_discount_ttc
		
		# Calculate from Services
		for service in self.invoice_items_services:
			if service.price:
				# Service price TTC
				line_ttc_before_discount = flt(service.price)
				
				# Apply item-level discount on TTC
				line_discount_ttc = 0
				if service.remise and flt(service.remise) > 0:
					line_discount_ttc = line_ttc_before_discount * (flt(service.remise) / 100)
				
				# Line TTC after discount
				line_ttc = line_ttc_before_discount - line_discount_ttc
				total_ttc += line_ttc
				
				# Extract HT from TTC (don't round line items)
				if service.tva:
					tva_rate = flt(service.tva) / 100
					line_ht = line_ttc / (1 + tva_rate)
					total_ht += line_ht
					
					# Discount in HT terms
					if line_discount_ttc > 0:
						discount_ht = line_discount_ttc / (1 + tva_rate)
						remise_total_amount += discount_ht
				else:
					# No TVA - TTC = HT
					total_ht += line_ttc
					if line_discount_ttc > 0:
						remise_total_amount += line_discount_ttc
		
		# Round final totals
		self.total_ht = flt(total_ht, 2)
		self.net_a_payer = flt(total_ttc, 2)
		
		# Calculate Total TVA as difference to ensure TTC = HT + TVA
		self.total_tva = flt(self.net_a_payer - self.total_ht, 2)
		self.remise_total = flt(remise_total_amount, 2)
	
	def set_total_in_letters(self):
		"""Convert Net à Payer to French words"""
		if self.net_a_payer:
			self.total_in_letters = number_to_french_words(self.net_a_payer)
		else:
			self.total_in_letters = "Zéro"


def number_to_french_words(number):
	"""Convert a number to French words"""
	if not number or number == 0:
		return "Zéro"
	
	ones = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"]
	teens = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"]
	tens = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt"]
	
	def convert_below_hundred(n):
		if n < 10:
			return ones[n]
		if n < 20:
			return teens[n - 10]
		
		ten = n // 10
		one = n % 10
		
		if ten == 7 or ten == 9:
			if ten == 7:
				return "soixante-" + (teens[one] if one > 0 else "dix")
			else:
				return "quatre-vingt-" + (teens[one] if one > 0 else "dix")
		
		if ten == 8 and one == 0:
			return "quatre-vingts"
		
		result = tens[ten]
		if one == 1 and ten < 8:
			result += " et un"
		elif one > 0:
			result += "-" + ones[one]
		
		return result
	
	def convert_below_thousand(n):
		if n < 100:
			return convert_below_hundred(n)
		
		hundred = n // 100
		rest = n % 100
		
		if hundred == 1:
			result = "cent"
		else:
			result = ones[hundred] + " cent"
		
		if hundred > 1 and rest == 0:
			result += "s"
		
		if rest > 0:
			result += " " + convert_below_hundred(rest)
		
		return result
	
	# Split into integer and decimal parts
	parts = str(float(number)).split('.')
	integer_part = int(parts[0])
	decimal_part = int(parts[1][:2].ljust(2, '0')) if len(parts) > 1 and parts[1] else 0
	
	result = ""
	
	if integer_part == 0:
		result = "zéro"
	elif integer_part < 1000:
		result = convert_below_thousand(integer_part)
	elif integer_part < 1000000:
		thousands = integer_part // 1000
		rest = integer_part % 1000
		
		if thousands == 1:
			result = "mille"
		else:
			result = convert_below_thousand(thousands) + " mille"
		
		if rest > 0:
			result += " " + convert_below_thousand(rest)
	else:
		millions = integer_part // 1000000
		rest = integer_part % 1000000
		
		if millions == 1:
			result = "un million"
		else:
			result = convert_below_thousand(millions) + " millions"
		
		if rest >= 1000:
			thousands = rest // 1000
			remainder = rest % 1000
			
			if thousands == 1:
				result += " mille"
			else:
				result += " " + convert_below_thousand(thousands) + " mille"
			
			if remainder > 0:
				result += " " + convert_below_thousand(remainder)
		elif rest > 0:
			result += " " + convert_below_thousand(rest)
	
	# Add currency
	result += " dinars"
	
	# Add centimes if present
	if decimal_part > 0:
		result += " et " + convert_below_hundred(decimal_part) + " millimes"
	
	# Capitalize first letter
	return result[0].upper() + result[1:]


@frappe.whitelist()
def create_invoice_from_technical_sheet(technical_sheet_name):
	"""Create Invoice from Technical Sheet"""
	tech_sheet = frappe.get_doc("Technical Sheet", technical_sheet_name)
	
	# Check if already created
	existing_invoice = frappe.db.exists("Invoice", {"technical_sheet": technical_sheet_name})
	if existing_invoice:
		frappe.throw("Invoice already exists for this Technical Sheet")
	
	# Create new Invoice
	invoice = frappe.new_doc("Invoice")
	invoice.technical_sheet = tech_sheet.name
	invoice.reception = tech_sheet.reception
	invoice.client = tech_sheet.client
	invoice.phone = tech_sheet.phone
	
	# Copy parts
	for part in tech_sheet.parts_needed:
		invoice.append("invoice_items_parts", {
			"product": part.product,
			"qte": part.qte,
			"pu_ttc": part.pu_ttc,
			"pu_ht": part.pu_ht,
			"tva": part.tva,
			"remise": part.remise
		})
	
	# Copy services
	for service in tech_sheet.services_needed:
		invoice.append("invoice_items_services", {
			"service": service.service,
			"price": service.price,
			"price_ht": service.price_ht,
			"tva": service.tva,
			"remise": service.remise
		})
	
	invoice.insert()
	
	return invoice.name
