(function () {
    'use strict';

    angular.module('MetronicApp')
        .controller('sideBarController', sideBarController);

    sideBarController.$inject = ['$scope', '$rootScope', '$http', 'authService'];

    function sideBarController($scope, $rootScope, $http, authService) {
  
        $rootScope.GetMenu = function () {
         
            $http.get('api/portal/GetMenu/').success(function (data, status, headers, config) {
                $rootScope.Menus = data;
                console.log(data);
            }).error(function (data) {
                console.log(data);
            });
        }

        $scope.SignOut = function () {
            window.location = location.protocol + '//' + location.host + '/Login.html?logout=1';
            //authService.logOut();
            //$http.get('/api/login/SignOut')
            //    .success(function (data, status, headers, config) {

            //        window.location = "http://accounts.google.com/logout?&continue=https://appengine.google.com/_ah/logout?continue=http://portal.miuegypt.edu.eg"; 
            //    });

            //$scope.showlogin = true;
            //$scope.$apply();
        }
    }
})();
