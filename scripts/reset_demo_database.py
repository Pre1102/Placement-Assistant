import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

from scripts.seed_database import seed_database

if __name__ == "__main__":
    seed_database(reset=True)
