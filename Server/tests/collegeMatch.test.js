import test from 'node:test';
import assert from 'node:assert/strict';
import { doesCollegeMatch } from '../services/collegeMatch.js';

test('matches acronym against full college name', () => {
  assert.equal(doesCollegeMatch('TCET', 'Thakur College of Engineering and Technology'), true);
  assert.equal(doesCollegeMatch('Thakur College of Engineering and Technology', 'TCET'), true);
});

test('matches substring and token overlap variants', () => {
  assert.equal(doesCollegeMatch('University of Mumbai', 'Mumbai University'), true);
  assert.equal(doesCollegeMatch('IIT Bombay', 'Indian Institute of Technology Bombay'), true);
});

test('rejects unrelated colleges', () => {
  assert.equal(doesCollegeMatch('TCET Mumbai', 'Delhi Technological University'), false);
  assert.equal(doesCollegeMatch('Stanford University', 'VJTI Mumbai'), false);
});

test('rejects empty or missing strings', () => {
  assert.equal(doesCollegeMatch('', 'Thakur College of Engineering and Technology'), false);
  assert.equal(doesCollegeMatch('TCET', ''), false);
  assert.equal(doesCollegeMatch('', ''), false);
});
