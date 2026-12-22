from fastapi import Body, FastAPI
from datetime import date
import random
import requests

#divides number into parts (each function has a decimal between 0.5) instead of a random float
increment = 2

stretchMax = 5
translateMax = 3

#use fastapi to get max/mins instead of hardcoding, random numbers are between increment*max and increment*min then divided by increment to be between 0.5 and 1
#use this function to generate a daily function instead of the random one

def generateTargetWave(numWaves):
    waveList = []
    stretchMin = stretchMax * -1
    translateMin = translateMax*-1

    dateNum = date.today().toordinal()
    for i in range(numWaves):
        random.seed((dateNum*(date(2008,1,3).toordinal()))*(i+1.3))
        A = random.randint(stretchMin*increment,stretchMax*increment)/increment
        B = random.randint(stretchMin*increment,stretchMax*increment)/increment
        C = random.randint(translateMin*increment,translateMax*increment)/increment
        D = random.randint(translateMin*increment,translateMax*increment)/increment
        waveList.append([A, B, C, D])
    return [waveList, translateMax, stretchMax]


#generate wave every day and send to frontend and changes every day using cron and vercel
#make database that gets score and saves it and resets every day using cron and vercel
app = FastAPI(title = "Waveform API")

#send target function
@app.get("/api/generateTarget")
def sendTargetFunc(numWaves: int = 5):
    return generateTargetWave(numWaves)


@app.post("/api/submitScore")
def receiveScore(submission: float = Body(...)):
    print(submission)
    return submission