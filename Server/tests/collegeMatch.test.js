import test from 'node:test';
import assert from 'node:assert/strict';
import { doesCollegeMatch } from '../services/collegeMatch.js';

test('rejects different campuses sharing only prefix or city', () => {
  assert.equal(doesCollegeMatch('IIT Bombay', 'IIT Delhi'), false);
  assert.equal(doesCollegeMatch('TCET Mumbai', 'VJTI Mumbai'), false);
});

test('rejects partial distinctive-token overlap and mismatched institution types', () => {
  assert.equal(doesCollegeMatch('Shri Ram College', 'Shri Vaishnav College'), false);
  assert.equal(doesCollegeMatch('Sardar Patel Institute', 'Sardar Patel College'), false);
});

test('matches Thakur College with ampersand and Kandivali suffix', () => {
  assert.equal(
    doesCollegeMatch(
      'Thakur College of Engineering and Technology',
      'Thakur College of Engineering & Technology, Kandivali'
    ),
    true
  );
});

test('matches IIT Bombay against Indian Institute of Technology Bombay', () => {
  assert.equal(doesCollegeMatch('IIT Bombay', 'Indian Institute of Technology Bombay'), true);
});

test('matches 3+ char acronym against full college name', () => {
  assert.equal(doesCollegeMatch('TCET', 'Thakur College of Engineering and Technology'), true);
  assert.equal(doesCollegeMatch('Thakur College of Engineering and Technology', 'TCET'), true);
});

test('matches reordered University of Mumbai vs Mumbai University', () => {
  assert.equal(doesCollegeMatch('University of Mumbai', 'Mumbai University'), true);
});

test('rejects unrelated colleges and empty strings', () => {
  assert.equal(doesCollegeMatch('Stanford University', 'VJTI Mumbai'), false);
  assert.equal(doesCollegeMatch('', 'Thakur College of Engineering and Technology'), false);
  assert.equal(doesCollegeMatch('TCET', ''), false);
  assert.equal(doesCollegeMatch('', ''), false);
});
