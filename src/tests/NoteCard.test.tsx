// NoteCard Component Unit Tests
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import NoteCard from '../components/notes/NoteCard';
import { NotesContext } from '../context/NotesContext';

// Mock the useNavigate hook
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => <div {...props}>{children}</div>,
  },
}));

describe('NoteCard Component Tests', () => {
  const mockNote = {
    _id: '1',
    title: 'Test Note',
    content: 'This is a test note content',
    tags: ['test', 'sample'],
    isPinned: false,
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mockContextValue = {
    notes: [mockNote],
    togglePinNote: vi.fn(),
    toggleArchiveNote: vi.fn(),
    deleteNote: vi.fn(),
    addNote: vi.fn(),
    updateNote: vi.fn(),
    loading: false,
    error: null,
  };

  const renderNoteCard = (note = mockNote, contextValue = mockContextValue) => {
    return render(
      <BrowserRouter>
        <NotesContext.Provider value={contextValue}>
          <NoteCard note={note} />
        </NotesContext.Provider>
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering Tests', () => {
    test('should render note title and content', () => {
      renderNoteCard();
      
      expect(screen.getByText('Test Note')).toBeInTheDocument();
      expect(screen.getByText('This is a test note content')).toBeInTheDocument();
    });

    test('should render note tags', () => {
      renderNoteCard();
      
      expect(screen.getByText('test')).toBeInTheDocument();
      expect(screen.getByText('sample')).toBeInTheDocument();
    });

    test('should show pin icon when note is pinned', () => {
      const pinnedNote = { ...mockNote, isPinned: true };
      renderNoteCard(pinnedNote);
      
      const pinButton = screen.getByRole('button', { name: /pin/i });
      expect(pinButton).toBeInTheDocument();
    });

    test('should show archive icon when note is archived', () => {
      const archivedNote = { ...mockNote, isArchived: true };
      renderNoteCard(archivedNote);
      
      const archiveButton = screen.getByRole('button', { name: /archive/i });
      expect(archiveButton).toBeInTheDocument();
    });

    test('should truncate long content', () => {
      const longContentNote = {
        ...mockNote,
        content: 'This is a very long note content that should be truncated when displayed in the note card to maintain proper layout and readability.',
      };
      renderNoteCard(longContentNote);
      
      const contentElement = screen.getByText(/This is a very long note content/);
      expect(contentElement).toBeInTheDocument();
    });
  });

  describe('Interaction Tests', () => {
    test('should navigate to note detail on click', () => {
      renderNoteCard();
      
      const noteCard = screen.getByText('Test Note').closest('div');
      fireEvent.click(noteCard);
      
      expect(mockNavigate).toHaveBeenCalledWith('/notes/1');
    });

    test('should toggle pin on pin button click', async () => {
      renderNoteCard();
      
      const pinButton = screen.getByRole('button', { name: /pin/i });
      fireEvent.click(pinButton);
      
      await waitFor(() => {
        expect(mockContextValue.togglePinNote).toHaveBeenCalledWith('1');
      });
    });

    test('should toggle archive on archive button click', async () => {
      renderNoteCard();
      
      const archiveButton = screen.getByRole('button', { name: /archive/i });
      fireEvent.click(archiveButton);
      
      await waitFor(() => {
        expect(mockContextValue.toggleArchiveNote).toHaveBeenCalledWith('1');
      });
    });

    test('should delete note on delete button click', async () => {
      renderNoteCard();
      
      const moreOptionsButton = screen.getByRole('button', { name: /more/i });
      fireEvent.click(moreOptionsButton);
      
      const deleteButton = screen.getByRole('button', { name: /delete/i });
      fireEvent.click(deleteButton);
      
      await waitFor(() => {
        expect(mockContextValue.deleteNote).toHaveBeenCalledWith('1');
      });
    });

    test('should not trigger navigation when action buttons are clicked', () => {
      renderNoteCard();
      
      const pinButton = screen.getByRole('button', { name: /pin/i });
      fireEvent.click(pinButton);
      
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    test('should handle note without tags', () => {
      const noteWithoutTags = { ...mockNote, tags: [] };
      renderNoteCard(noteWithoutTags);
      
      expect(screen.getByText('Test Note')).toBeInTheDocument();
    });

    test('should handle note with empty content', () => {
      const noteWithEmptyContent = { ...mockNote, content: '' };
      renderNoteCard(noteWithEmptyContent);
      
      expect(screen.getByText('Test Note')).toBeInTheDocument();
    });

    test('should handle note with special characters in title', () => {
      const noteWithSpecialChars = { ...mockNote, title: 'Test & Note <script>' };
      renderNoteCard(noteWithSpecialChars);
      
      expect(screen.getByText('Test & Note <script>')).toBeInTheDocument();
    });

    test('should handle missing note properties gracefully', () => {
      const incompleteNote = {
        _id: '1',
        title: 'Incomplete Note',
        // Missing other properties
      };
      
      expect(() => renderNoteCard(incompleteNote)).not.toThrow();
    });
  });

  describe('Accessibility Tests', () => {
    test('should have proper ARIA labels for buttons', () => {
      renderNoteCard();
      
      const pinButton = screen.getByRole('button', { name: /pin/i });
      const archiveButton = screen.getByRole('button', { name: /archive/i });
      
      expect(pinButton).toHaveAttribute('aria-label');
      expect(archiveButton).toHaveAttribute('aria-label');
    });

    test('should be keyboard accessible', () => {
      renderNoteCard();
      
      const noteCard = screen.getByText('Test Note').closest('div');
      
      // Test keyboard navigation
      fireEvent.keyDown(noteCard, { key: 'Enter', code: 'Enter' });
      expect(mockNavigate).toHaveBeenCalledWith('/notes/1');
    });

    test('should have proper role attributes', () => {
      renderNoteCard();
      
      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });
  });
});