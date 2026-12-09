# Ambulance Management – LifeLink

## Overview
The Ambulance Management module helps users search for sample ambulance services based on their location and view emergency transport information.

## Features
- Search ambulances by city or area.
- Display ambulance name and type (BLS/ALS).
- Show location and distance.
- Display ambulance availability status.
- View detailed ambulance information.
- Display ambulance contact notification.
- Show an emergency notice.
- Integrate Nearby Emergency Search.

## Technologies Used
- React
- JavaScript
- CSS
- React useState Hook
- Vitest
- React Testing Library

## Files
- src/pages/Ambulance.jsx
- src/styles/Ambulance.css
- src/data/ambulances.js
- src/pages/ambulance.test.jsx
- src/components/NearbyEmergencySearch.jsx

## Testing
Automated tests cover:
1. Page rendering.
2. Ambulance records.
3. Location search.
4. Empty search results.
5. Ambulance types and availability.
6. Details modal.
7. Contact notification.
8. Nearby Emergency Search integration.

## Note
Ambulance records are sample static data. Availability and contact details are not live dispatch information. For emergencies, contact local emergency services.
