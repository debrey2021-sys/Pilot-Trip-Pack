import test from 'node:test';
import assert from 'node:assert/strict';
import { createOvernightsController, isNativeDateInputSupported } from '../src/ui/overnights-controller.js';

test('isNativeDateInputSupported returns true when date input is supported', () => {
  const documentRef = {
    createElement() {
      return {
        type: 'text',
        setAttribute(name, value) {
          if (name === 'type') this.type = value;
        }
      };
    }
  };
  assert.equal(isNativeDateInputSupported(documentRef), true);
});

test('isNativeDateInputSupported returns false when date input falls back to text', () => {
  const documentRef = {
    createElement() {
      return {
        type: 'text',
        setAttribute() {
          this.type = 'text';
        }
      };
    }
  };
  assert.equal(isNativeDateInputSupported(documentRef), false);
});

test('createOvernightsController closeAutocomplete hides lists when click is outside code input', () => {
  const listA = { style: { display: 'block' } };
  const listB = { style: { display: 'block' } };
  const documentRef = {
    getElementById() {
      return null;
    },
    querySelectorAll(selector) {
      if (selector === '.autocomplete-list') return [listA, listB];
      return [];
    },
    createElement() {
      return { setAttribute() {}, type: 'date' };
    }
  };

  const controller = createOvernightsController({
    documentRef,
    getOvernights: () => [],
    setOvernights: () => {},
    getAirports: () => [],
    renderOvernightRow: () => '',
    getAirportAutocompleteMatches: () => [],
    renderAirportAutocomplete: () => '',
    persistState: () => {},
    openDatePicker: () => {}
  });

  controller.closeAutocomplete({ closest: () => null });
  assert.equal(listA.style.display, 'none');
  assert.equal(listB.style.display, 'none');
});

test('createOvernightsController closeAutocomplete leaves lists when click is inside code input', () => {
  const list = { style: { display: 'block' } };
  const documentRef = {
    getElementById() {
      return null;
    },
    querySelectorAll(selector) {
      if (selector === '.autocomplete-list') return [list];
      return [];
    },
    createElement() {
      return { setAttribute() {}, type: 'date' };
    }
  };

  const controller = createOvernightsController({
    documentRef,
    getOvernights: () => [],
    setOvernights: () => {},
    getAirports: () => [],
    renderOvernightRow: () => '',
    getAirportAutocompleteMatches: () => [],
    renderAirportAutocomplete: () => '',
    persistState: () => {},
    openDatePicker: () => {}
  });

  controller.closeAutocomplete({ closest: () => ({}) });
  assert.equal(list.style.display, 'block');
});
