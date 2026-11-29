import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';

describe('WEB PAGE CREATION UI End-to-End Flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders clean empty state, creates a project, edits across studios, and persists', async () => {
    render(<App />);

    // Empty state appears without fake projects
    expect(await screen.findByText('No website projects yet')).toBeTruthy();

    // Open Create New Website wizard
    const createButtons = screen.getAllByRole('button', { name: /Create New Website/i });
    fireEvent.click(createButtons[0]);

    // Step 1: Enter name
    const nameInput = screen.getByLabelText(/Business or Website Name/i);
    fireEvent.change(nameInput, { target: { value: 'Harbor Bistro' } });
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    // Step 2: Select Restaurants
    const filterInput = screen.getByPlaceholderText(/Filter 24 business categories/i);
    fireEvent.change(filterInput, { target: { value: 'Restaurants' } });
    fireEvent.click(screen.getByText('Restaurants'));
    fireEvent.click(screen.getByRole('button', { name: /Choose Starting Design/i }));

    // Step 3: Open Visual Editor
    fireEvent.click(screen.getByRole('button', { name: /Open Visual Editor/i }));

    // Editor workspace renders with project name
    const brandMatches = await screen.findAllByText('Harbor Bistro');
    expect(brandMatches.length).toBeGreaterThan(0);

    // Switch to Pages tab and add a custom page
    fireEvent.click(screen.getByRole('button', { name: 'Pages' }));
    const pageInput = screen.getByPlaceholderText(/Page name/i);
    fireEvent.change(pageInput, { target: { value: 'Private Dining' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    const pageMatches = await screen.findAllByText('Private Dining');
    expect(pageMatches.length).toBeGreaterThan(0);

    // Switch to Blocks tab and insert a Button block
    fireEvent.click(screen.getByRole('button', { name: 'Blocks' }));
    fireEvent.click(screen.getByRole('button', { name: 'Button' }));
    expect(await screen.findByText('Block: Action Button')).toBeTruthy();

    // Switch to Products tab and add a product
    fireEvent.click(screen.getAllByRole('button', { name: 'Products' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    const itemMatches = await screen.findAllByText('New Item 5');
    expect(itemMatches.length).toBeGreaterThan(0);

    // Background Studio: Add gradient layer
    fireEvent.click(screen.getByRole('button', { name: 'Bg Studio' }));
    fireEvent.click(screen.getByRole('button', { name: 'Gradient' }));
    expect(await screen.findByText('Edit: Gradient')).toBeTruthy();

    // Motion Studio: Apply entrance animation
    fireEvent.click(screen.getByRole('button', { name: 'Motion' }));
    fireEvent.click(screen.getByText('Fade In Up'));
    expect(await screen.findByText('Add to Timeline Sequence')).toBeTruthy();

    // Undo / Redo test
    fireEvent.click(screen.getByLabelText('Undo'));
    fireEvent.click(screen.getByLabelText('Redo'));

    // Switch device previews
    fireEvent.click(screen.getByLabelText('Mobile Preview'));
    fireEvent.click(screen.getByLabelText('Tablet Preview'));
    fireEvent.click(screen.getByLabelText('Desktop Preview'));

    // Toggle Builder Dark/Light mode
    fireEvent.click(screen.getByLabelText('Toggle application theme'));
    expect(document.documentElement.getAttribute('data-app-theme')).toBe('light');

    // Open Export / QR Modal and validate URL check
    fireEvent.click(screen.getByRole('button', { name: /Export \/ QR/i }));
    expect(await screen.findByText('Export Website & QR Sharing')).toBeTruthy();
    const urlField = screen.getByPlaceholderText('https://your-site.netlify.app');
    fireEvent.change(urlField, { target: { value: 'http://localhost:5173' } });
    expect(await screen.findByText(/Local preview address detected/i)).toBeTruthy();
    fireEvent.change(urlField, { target: { value: 'https://harbor-bistro.netlify.app' } });
    expect(await screen.findByText(/Valid public HTTPS website URL/i)).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Close export modal'));

    // Save & return to dashboard
    fireEvent.click(screen.getByRole('button', { name: /Projects/i }));
    await waitFor(() => {
      expect(screen.getAllByText('Harbor Bistro').length).toBeGreaterThan(0);
    });

    // Duplicate project
    fireEvent.click(screen.getByLabelText('Duplicate Harbor Bistro'));
    expect(await screen.findByText('Harbor Bistro (Copy)')).toBeTruthy();

    // Delete duplicated project with confirmation
    fireEvent.click(screen.getByLabelText('Delete Harbor Bistro (Copy)'));
    expect(await screen.findByText(/Delete "Harbor Bistro \(Copy\)"\?/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Project' }));
    await waitFor(() => {
      expect(screen.queryByText('Harbor Bistro (Copy)')).toBeNull();
    });
  });
});
