/**
 * Database configuration and utilities
 */

import { PrismaClient } from '@prisma/client';

// Global variable to store Prisma client instance
let prisma: PrismaClient;

/**
 * Get or create Prisma client instance
 */
export function getPrismaClient(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });
  }
  return prisma;
}

/**
 * Initialize database connection
 */
export async function initializeDatabase(): Promise<void> {
  try {
    const client = getPrismaClient();
    await client.$connect();
    console.log('Database connected successfully');
  } catch (error) {
    console.error('Failed to connect to database:', error);
    throw error;
  }
}

/**
 * Close database connection
 */
export async function closeDatabase(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
    console.log('Database connection closed');
  }
}

/**
 * Health check for database
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    const client = getPrismaClient();
    await client.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  }
}

/**
 * Database error handler
 */
export function handleDatabaseError(error: any): never {
  console.error('Database error:', error);
  
  // Log specific error types
  if (error.code === 'P2002') {
    throw new Error('Unique constraint violation');
  } else if (error.code === 'P2025') {
    throw new Error('Record not found');
  } else if (error.code === 'P2003') {
    throw new Error('Foreign key constraint violation');
  } else {
    throw new Error('Database operation failed');
  }
}

// Export Prisma client for direct use if needed
export { prisma };
