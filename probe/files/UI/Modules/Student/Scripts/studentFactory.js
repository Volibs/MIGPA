(function () {
    'use strict';

    angular.module('MetronicApp').factory('studentFactory', studentFactory);

    studentFactory.$inject = ['$http'];

    function studentFactory($http) {
        var service = {
            getStudents: getStudents,
            getFaculties: getFaculties
        };

        return service;

        function getStudents(student) {
            return $http.post('/api/Student/GetStudents', student);
        }

        function getFaculties() {
            return $http.get('/api/Student/GetFaculties');
        }
    }
})();