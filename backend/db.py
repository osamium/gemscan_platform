import os
import psycopg2
from psycopg2 import pool
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

DB_HOST = os.getenv("DB_HOST")
DB_NAME = os.getenv("DB_NAME")
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_PORT = int(os.getenv("DB_PORT"))

# Initialize connection pool
connection_pool = psycopg2.pool.SimpleConnectionPool(
    1, 20,  # minconn, maxconn
    host=DB_HOST,
    database=DB_NAME,
    user=DB_USER,
    password=DB_PASSWORD,
    port=DB_PORT
)

def get_db():
    """
    Get a connection from the pool.
    Use this in a 'with' statement or remember to close it.
    """
    try:
        conn = connection_pool.getconn()
        return conn
    except Exception as e:
        print("Error getting DB connection:", e)
        return None

def release_db(conn):
    """
    Return a connection back to the pool.
    """
    if conn:
        connection_pool.putconn(conn)

def close_all():
    """
    Close all connections (usually on shutdown)
    """
    connection_pool.closeall()
