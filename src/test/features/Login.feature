Feature: Login

Scenario: TC_01
  Given the user is on the login page
  When the user enters "UserName" and "Password" from excel for the scenario
  And clicks the login button
  Then the user should be redirected to the dashboard page

  Scenario: TC_02
  Given the user is on the login page
  When the user enters "UserName" and "Password" from excel for the scenario
  And clicks the login button
  Then the user should be redirected to the dashboard page
