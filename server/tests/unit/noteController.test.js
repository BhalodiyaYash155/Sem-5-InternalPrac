// Note Controller Unit Tests
import request from 'supertest';
import app from '../../server.js';
import Note from '../../models/Note.js';
import User from '../../models/User.js';
import jwt from 'jsonwebtoken';

describe('Note Controller Tests', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    // Create and authenticate a user for note operations
    const userResponse = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Note Test User',
        email: 'notetest@example.com',
        password: 'password123'
      });
    
    authToken = userResponse.body.token;
    userId = userResponse.body.user._id;
  });

  describe('POST /api/notes', () => {
    test('should create a new note successfully', async () => {
      const noteData = {
        title: 'Test Note',
        content: 'This is a test note content',
        tags: ['test', 'sample'],
        category: 'personal'
      };

      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${authToken}`)
        .send(noteData)
        .expect(201);

      expect(response.body).toHaveProperty('_id');
      expect(response.body.title).toBe('Test Note');
      expect(response.body.content).toBe('This is a test note content');
      expect(response.body.tags).toEqual(['test', 'sample']);
      expect(response.body.user).toBe(userId);
    });

    test('should fail without authentication', async () => {
      const noteData = {
        title: 'Test Note',
        content: 'This is a test note content'
      };

      const response = await request(app)
        .post('/api/notes')
        .send(noteData)
        .expect(401);

      expect(response.body.message).toBe('Not authorized, no token');
    });

    test('should fail with invalid token', async () => {
      const noteData = {
        title: 'Test Note',
        content: 'This is a test note content'
      };

      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', 'Bearer invalidtoken')
        .send(noteData)
        .expect(401);

      expect(response.body).toHaveProperty('message');
    });

    test('should fail with missing required fields', async () => {
      const noteData = {
        content: 'Content without title'
      };

      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${authToken}`)
        .send(noteData)
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
  });

  describe('GET /api/notes', () => {
    beforeEach(async () => {
      // Create sample notes for testing
      await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'First Note',
          content: 'First note content',
          tags: ['first']
        });

      await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Second Note',
          content: 'Second note content',
          tags: ['second']
        });
    });

    test('should get all user notes', async () => {
      const response = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(2);
      expect(response.body[0]).toHaveProperty('title');
      expect(response.body[0]).toHaveProperty('content');
    });

    test('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/notes')
        .expect(401);

      expect(response.body.message).toBe('Not authorized, no token');
    });

    test('should return empty array for user with no notes', async () => {
      // Create new user
      const newUserResponse = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'New User',
          email: 'newuser@example.com',
          password: 'password123'
        });

      const response = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${newUserResponse.body.token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(0);
    });
  });

  describe('PUT /api/notes/:id', () => {
    let noteId;

    beforeEach(async () => {
      // Create a note to update
      const noteResponse = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Original Title',
          content: 'Original content'
        });
      
      noteId = noteResponse.body._id;
    });

    test('should update note successfully', async () => {
      const updateData = {
        title: 'Updated Title',
        content: 'Updated content',
        tags: ['updated']
      };

      const response = await request(app)
        .put(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.title).toBe('Updated Title');
      expect(response.body.content).toBe('Updated content');
      expect(response.body.tags).toEqual(['updated']);
    });

    test('should fail with invalid note ID', async () => {
      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/notes/invalidid')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    test('should fail without authentication', async () => {
      const updateData = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put(`/api/notes/${noteId}`)
        .send(updateData)
        .expect(401);

      expect(response.body.message).toBe('Not authorized, no token');
    });
  });

  describe('DELETE /api/notes/:id', () => {
    let noteId;

    beforeEach(async () => {
      // Create a note to delete
      const noteResponse = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Note to Delete',
          content: 'This note will be deleted'
        });
      
      noteId = noteResponse.body._id;
    });

    test('should delete note successfully', async () => {
      const response = await request(app)
        .delete(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.message).toBe('Note deleted');
    });

    test('should fail with invalid note ID', async () => {
      const response = await request(app)
        .delete('/api/notes/invalidid')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    test('should fail without authentication', async () => {
      const response = await request(app)
        .delete(`/api/notes/${noteId}`)
        .expect(401);

      expect(response.body.message).toBe('Not authorized, no token');
    });
  });
});