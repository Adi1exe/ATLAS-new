install python, postreSQL, nodeJS and other components

install postgreSQL
open PgAdmin4
add a new database in server > databases by the name: dashboard_db

1. in the backend folder perform these commands

```
python -m venv venv
venv\Scripts\activate
```
2. then install the libraries using the requirements.txt folder
```
pip install -r requirements.txt
```
3. run models.py
```
python models.py
```
4. run app.py
```
python app.py
```
5. open new terminal and navigate to frontend\atlas
6. install npm dependencies using 
```
npm install
```
7. run the frontend
```
npm run dev
```
