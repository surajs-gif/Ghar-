// What a tenant or owner can ask to be fixed. Category, then the specific problem.
export const CATALOG: Record<string, string[]> = {
  Plumbing: ['Tap leaking', 'Blocked drain or sink', 'Toilet flush not working', 'Low water pressure', 'Geyser not heating', 'Pipe leak or seepage'],
  Electrical: ['No power in a room', 'Switch or socket not working', 'Fan not working', 'Light fitting', 'MCB keeps tripping', 'Inverter or battery'],
  Appliances: ['AC not cooling', 'Refrigerator', 'Washing machine', 'Chimney or hob', 'Water purifier (RO)'],
  Carpentry: ['Door or lock broken', 'Window or latch', 'Wardrobe or cabinet hinge', 'Furniture repair'],
  'Walls and paint': ['Damp patch or cracks', 'Broken tiles', 'Paint peeling', 'Roof or terrace leak'],
  'Pest control': ['Cockroaches', 'Termites', 'Rats or mice', 'Mosquitoes', 'Bed bugs'],
  Other: ['Something else'],
};
export const CATS = Object.keys(CATALOG);
// Typical quotes used by the demo when a vendor is asked to quote.
export const TYPICAL: Record<string, number> = { Plumbing: 1200, Electrical: 900, Appliances: 2500, Carpentry: 1500, 'Walls and paint': 8000, 'Pest control': 2200, Other: 1500 };

export const INDIAN_CITIES = [
  'Agra', 'Ahmedabad', 'Ajmer', 'Allahabad (Prayagraj)', 'Amritsar', 'Aurangabad', 'Bengaluru', 'Bhopal', 'Bhubaneswar', 'Chandigarh', 'Chennai',
  'Coimbatore', 'Cuttack', 'Dehradun', 'Delhi', 'Dhanbad', 'Faridabad', 'Ghaziabad', 'Goa (Panaji)', 'Gurugram', 'Guwahati', 'Gwalior', 'Hubballi-Dharwad',
  'Hyderabad', 'Indore', 'Jabalpur', 'Jaipur', 'Jalandhar', 'Jammu', 'Jamshedpur', 'Jodhpur', 'Kanpur', 'Kochi', 'Kolhapur', 'Kolkata', 'Kota', 'Kozhikode',
  'Lucknow', 'Ludhiana', 'Madurai', 'Mangaluru', 'Meerut', 'Mohali', 'Mumbai', 'Mysuru', 'Nagpur', 'Nashik', 'Navi Mumbai', 'Noida', 'Patna', 'Puducherry',
  'Pune', 'Raipur', 'Rajkot', 'Ranchi', 'Salem', 'Shimla', 'Siliguri', 'Srinagar', 'Surat', 'Thane', 'Thiruvananthapuram', 'Thrissur', 'Tiruchirappalli',
  'Udaipur', 'Vadodara', 'Varanasi', 'Vijayawada', 'Visakhapatnam', 'Warangal',
];

export const COUNTRIES = ['India', 'United States', 'United Kingdom', 'UAE', 'Canada', 'Australia', 'Singapore', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Oman', 'Bahrain', 'Germany', 'New Zealand', 'Other'];
export const COUNTRY_FOR_DIAL: Record<string, string> = { '+91': 'India', '+1': 'United States', '+44': 'United Kingdom', '+971': 'UAE', '+65': 'Singapore', '+61': 'Australia', '+966': 'Saudi Arabia', '+974': 'Qatar', '+965': 'Kuwait', '+968': 'Oman', '+973': 'Bahrain', '+49': 'Germany', '+64': 'New Zealand' };
