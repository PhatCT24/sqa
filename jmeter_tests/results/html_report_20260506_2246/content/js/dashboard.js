/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 0.0, "KoPercent": 100.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.0, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "POST /auth/login (Stress)"], "isController": false}, {"data": [0.0, 500, 1500, "GET /banks/1"], "isController": false}, {"data": [0.0, 500, 1500, "GET /dashboard/active-users"], "isController": false}, {"data": [0.0, 500, 1500, "Login - Get Token"], "isController": false}, {"data": [0.0, 500, 1500, "GET /users/2 (By ID)"], "isController": false}, {"data": [0.0, 500, 1500, "GET /flashcards/decks/1"], "isController": false}, {"data": [0.0, 500, 1500, "POST /auth/login (Wrong Pass)"], "isController": false}, {"data": [0.0, 500, 1500, "GET /dashboard/table"], "isController": false}, {"data": [0.0, 500, 1500, "GET /subjects"], "isController": false}, {"data": [0.0, 500, 1500, "GET /flashcards/quiz/1"], "isController": false}, {"data": [0.0, 500, 1500, "GET /dashboard/card"], "isController": false}, {"data": [0.0, 500, 1500, "GET /dashboard/pie"], "isController": false}, {"data": [0.0, 500, 1500, "GET /flashcards/decks"], "isController": false}, {"data": [0.0, 500, 1500, "GET /exams (Public)"], "isController": false}, {"data": [0.0, 500, 1500, "GET /users (All)"], "isController": false}, {"data": [0.0, 500, 1500, "GET /exams/schedule"], "isController": false}, {"data": [0.0, 500, 1500, "GET /dashboard/line"], "isController": false}, {"data": [0.0, 500, 1500, "POST /auth/login"], "isController": false}, {"data": [0.0, 500, 1500, "GET /subjects (Stress)"], "isController": false}, {"data": [0.0, 500, 1500, "GET /exams/1"], "isController": false}, {"data": [0.0, 500, 1500, "GET /banks (Public)"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 6260, 6260, 100.0, 0.15638977635782747, 0, 33, 0.0, 1.0, 1.0, 1.0, 210.37066908626542, 461.21303915885335, 0.0], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["POST /auth/login (Stress)", 600, 600, 100.0, 0.21000000000000016, 0, 33, 0.0, 1.0, 1.0, 1.0, 20.163322915616494, 44.205722603084986, 0.0], "isController": false}, {"data": ["GET /banks/1", 250, 250, 100.0, 0.08400000000000007, 0, 1, 0.0, 0.0, 1.0, 1.0, 25.515411308430295, 55.93954920647071, 0.0], "isController": false}, {"data": ["GET /dashboard/active-users", 60, 60, 100.0, 0.06666666666666668, 0, 1, 0.0, 0.0, 1.0, 1.0, 6.316454363617223, 13.848085982735023, 0.0], "isController": false}, {"data": ["Login - Get Token", 1060, 1060, 100.0, 0.1735849056603774, 0, 33, 0.0, 1.0, 1.0, 1.0, 107.22233461460652, 235.07240352518716, 0.0], "isController": false}, {"data": ["GET /users/2 (By ID)", 250, 250, 100.0, 0.12000000000000005, 0, 1, 0.0, 1.0, 1.0, 1.0, 25.802456393848693, 56.56886191815461, 0.0], "isController": false}, {"data": ["GET /flashcards/decks/1", 250, 250, 100.0, 0.09599999999999999, 0, 1, 0.0, 0.0, 1.0, 1.0, 25.541479362484676, 55.99670036013486, 0.0], "isController": false}, {"data": ["POST /auth/login (Wrong Pass)", 150, 150, 100.0, 0.38666666666666644, 0, 33, 0.0, 1.0, 1.0, 16.68000000000029, 15.387771850636028, 33.73588652800575, 0.0], "isController": false}, {"data": ["GET /dashboard/table", 60, 60, 100.0, 0.08333333333333334, 0, 1, 0.0, 0.0, 1.0, 1.0, 6.316454363617223, 13.848085982735023, 0.0], "isController": false}, {"data": ["GET /subjects", 500, 500, 100.0, 0.21200000000000002, 0, 33, 0.0, 1.0, 1.0, 1.0, 50.638039295118496, 111.01796700931739, 0.0], "isController": false}, {"data": ["GET /flashcards/quiz/1", 250, 250, 100.0, 0.09200000000000005, 0, 1, 0.0, 0.0, 1.0, 1.0, 25.544089097782773, 56.00242189894758, 0.0], "isController": false}, {"data": ["GET /dashboard/card", 60, 60, 100.0, 0.08333333333333337, 0, 1, 0.0, 0.0, 1.0, 1.0, 6.315789473684211, 13.846628289473685, 0.0], "isController": false}, {"data": ["GET /dashboard/pie", 60, 60, 100.0, 0.1, 0, 1, 0.0, 0.8999999999999986, 1.0, 1.0, 6.316454363617223, 13.848085982735023, 0.0], "isController": false}, {"data": ["GET /flashcards/decks", 250, 250, 100.0, 0.09599999999999999, 0, 1, 0.0, 0.0, 1.0, 1.0, 25.538870160384104, 55.99097999029523, 0.0], "isController": false}, {"data": ["GET /exams (Public)", 250, 250, 100.0, 0.10400000000000002, 0, 1, 0.0, 1.0, 1.0, 1.0, 25.512807429329524, 55.933840506684355, 0.0], "isController": false}, {"data": ["GET /users (All)", 250, 250, 100.0, 0.09199999999999993, 0, 1, 0.0, 0.0, 1.0, 1.0, 25.799793601651185, 56.56302405830753, 0.0], "isController": false}, {"data": ["GET /exams/schedule", 250, 250, 100.0, 0.07600000000000003, 0, 1, 0.0, 0.0, 1.0, 1.0, 25.518015719097683, 55.94525907165458, 0.0], "isController": false}, {"data": ["GET /dashboard/line", 60, 60, 100.0, 0.05000000000000001, 0, 1, 0.0, 0.0, 0.9499999999999957, 1.0, 6.316454363617223, 13.848085982735023, 0.0], "isController": false}, {"data": ["POST /auth/login", 250, 250, 100.0, 0.2599999999999998, 0, 33, 0.0, 1.0, 1.0, 1.0, 25.794469665703673, 56.551351952641355, 0.0], "isController": false}, {"data": ["GET /subjects (Stress)", 900, 900, 100.0, 0.18666666666666673, 0, 33, 0.0, 1.0, 1.0, 1.0, 60.23290054878865, 132.05357591018605, 0.0], "isController": false}, {"data": ["GET /exams/1", 250, 250, 100.0, 0.11200000000000007, 0, 1, 0.0, 1.0, 1.0, 1.0, 25.515411308430295, 55.93954920647071, 0.0], "isController": false}, {"data": ["GET /banks (Public)", 250, 250, 100.0, 0.12399999999999993, 0, 1, 0.0, 1.0, 1.0, 1.0, 25.507601265177023, 55.92242660187736, 0.0], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 6260, 100.0, 100.0], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 6260, 6260, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 6260, "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["POST /auth/login (Stress)", 600, 600, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 600, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /banks/1", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /dashboard/active-users", 60, 60, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 60, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["Login - Get Token", 1060, 1060, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 1060, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /users/2 (By ID)", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /flashcards/decks/1", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["POST /auth/login (Wrong Pass)", 150, 150, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 150, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /dashboard/table", 60, 60, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 60, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /subjects", 500, 500, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 500, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /flashcards/quiz/1", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /dashboard/card", 60, 60, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 60, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /dashboard/pie", 60, 60, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 60, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /flashcards/decks", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /exams (Public)", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /users (All)", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /exams/schedule", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /dashboard/line", 60, 60, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 60, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["POST /auth/login", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /subjects (Stress)", 900, 900, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 900, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /exams/1", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["GET /banks (Public)", 250, 250, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Operation not permitted", 250, "", "", "", "", "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
